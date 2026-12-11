import { getAccessToken, getSupabaseClient, getVerifiedUser } from './auth.js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase-config.js';

const BUCKET = 'meridian-videos';
const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024;
const FULL_FIELDS = 'id, user_id, object_path, original_name, title, rel_path, content_type, size_bytes, file_kind, folder, duration_sec, created_at';
const LEGACY_FIELDS = 'id, user_id, object_path, original_name, title, rel_path, content_type, size_bytes, created_at';

export const VIDEO_EXTENSIONS = new Set(['mp4', 'm4v', 'mov', 'webm', 'mkv', 'avi']);
export const DOCUMENT_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'csv', 'txt', 'md', 'rtf', 'zip',
]);

const EXT_TO_MIME = {
  pdf: 'application/pdf',
  txt: 'text/plain',
  md: 'text/markdown',
  csv: 'text/csv',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  rtf: 'application/rtf',
  zip: 'application/zip',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
  avi: 'video/x-msvideo',
};

export function fileExtension(name) {
  const m = String(name || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : '';
}

export function isVideoFile(fileOrName, contentType = '') {
  const ct = String(contentType || fileOrName?.type || '').toLowerCase();
  if (ct.startsWith('video/')) return true;
  const ext = fileExtension(typeof fileOrName === 'string' ? fileOrName : fileOrName?.name);
  return VIDEO_EXTENSIONS.has(ext);
}

export function isDocumentFile(fileOrName, contentType = '') {
  const ct = String(contentType || fileOrName?.type || '').toLowerCase();
  if (ct === 'application/pdf' || ct.startsWith('text/')) return true;
  const ext = fileExtension(typeof fileOrName === 'string' ? fileOrName : fileOrName?.name);
  return DOCUMENT_EXTENSIONS.has(ext);
}

function normalizeRow(row) {
  if (!row) return row;
  const kind = row.file_kind || (isVideoFile(row.original_name, row.content_type) ? 'video' : 'document');
  return {
    ...row,
    file_kind: kind,
    folder: row.folder || '',
    duration_sec: Number(row.duration_sec || 0),
  };
}

function isMissingColumnError(error) {
  const msg = String(error?.message || '').toLowerCase();
  return error?.code === '42703' || msg.includes('file_kind') || msg.includes('duration_sec') || msg.includes('folder');
}

async function ownerId() {
  const { user, verified } = await getVerifiedUser();
  if (!user || !verified) throw new Error('A verified account is required for private storage.');
  return user.id;
}

export function probeVideoDuration(file) {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !isVideoFile(file)) {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(file);
    const el = document.createElement('video');
    let settled = false;
    const finish = (sec) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(sec) && sec > 0 ? Math.round(sec) : 0);
    };
    const timer = setTimeout(() => finish(0), 4000);
    el.preload = 'metadata';
    el.onloadedmetadata = () => { clearTimeout(timer); finish(el.duration); };
    el.onerror = () => { clearTimeout(timer); finish(0); };
    el.src = url;
  });
}

export async function listPrivateFiles() {
  const userId = await ownerId();
  const client = getSupabaseClient();
  let { data, error } = await client.from('user_videos')
    .select(FULL_FIELDS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error && isMissingColumnError(error)) {
    ({ data, error } = await client.from('user_videos')
      .select(LEGACY_FIELDS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }));
  }
  if (error) throw error;
  return (data || []).map(normalizeRow);
}

export async function listPrivateVideos() {
  return listPrivateFiles();
}

function uploadObjectWithProgress({ bucket, objectPath, file, contentType, accessToken, onProgress }) {
  if (typeof XMLHttpRequest === 'undefined' || !accessToken || !SUPABASE_URL) {
    return null;
  }
  return new Promise((resolve, reject) => {
    const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
    const url = `${SUPABASE_URL.replace(/\/+$/, '')}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;
    const xhr = new XMLHttpRequest();
    let stallTimer = null;
    const resetStall = () => {
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        xhr.abort();
        reject(new Error('Upload stalled for 60 seconds. Check your connection or try a smaller file (Supabase Free allows up to 50 MB per file).'));
      }, 60000);
    };

    xhr.open('POST', url, true);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.setRequestHeader('cache-control', '3600');
    xhr.setRequestHeader('Content-Type', contentType || 'application/octet-stream');

    xhr.upload.onprogress = (ev) => {
      resetStall();
      if (typeof onProgress === 'function' && ev.lengthComputable && ev.total > 0) {
        onProgress({
          loaded: ev.loaded,
          total: ev.total,
          pct: Math.min(100, Math.round((ev.loaded / ev.total) * 100)),
        });
      }
    };
    xhr.onload = () => {
      clearTimeout(stallTimer);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      let msg = `Upload failed (HTTP ${xhr.status})`;
      try {
        const parsed = JSON.parse(xhr.responseText || '{}');
        if (parsed.message || parsed.error) msg = parsed.message || parsed.error;
      } catch (e) {}
      if (xhr.status === 413 || /maximum allowed size|payload too large/i.test(msg)) {
        msg = 'File exceeds your Supabase Storage size limit (50 MB max on the Supabase Free plan).';
      }
      reject(new Error(msg));
    };
    xhr.onerror = () => {
      clearTimeout(stallTimer);
      reject(new Error('Network error during upload. If this file is over 50 MB, Supabase Free blocks uploads above 50 MB.'));
    };
    xhr.onabort = () => {
      clearTimeout(stallTimer);
    };

    resetStall();
    xhr.send(file);
  });
}

export async function uploadPrivateFile(file, { title = '', folder = '', relPath = '', durationSec = 0, onProgress = null } = {}) {
  if (!(file instanceof File) || !file.size) throw new Error('Choose a non-empty file.');
  if (file.size > MAX_FILE_BYTES) throw new Error('The private storage limit is 2 GiB per file.');

  const video = isVideoFile(file);
  const doc = !video && isDocumentFile(file);
  if (!video && !doc) {
    throw new Error('Supported files: Videos (MP4, WebM, MOV, MKV, AVI) and Documents (PDF, DOCX, PPTX, XLSX, TXT, MD, CSV, RTF, ZIP).');
  }

  if (relPath && (relPath.startsWith('/') || relPath.split(/[\\/]/).includes('..'))) {
    throw new Error('The course path must be relative and cannot contain parent-directory segments.');
  }

  const ext = fileExtension(file.name);
  const contentType = file.type || EXT_TO_MIME[ext] || (video ? 'video/mp4' : 'application/octet-stream');
  const fileKind = video ? 'video' : 'document';
  const measuredDuration = video ? (durationSec || await probeVideoDuration(file)) : 0;

  const userId = await ownerId();
  const client = getSupabaseClient();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(-120) || (video ? 'video.mp4' : 'document');
  const objectPath = `${userId}/${crypto.randomUUID()}-${safeName}`;

  const accessToken = await getAccessToken().catch(() => null);
  const xhrPromise = uploadObjectWithProgress({
    bucket: BUCKET,
    objectPath,
    file,
    contentType,
    accessToken,
    onProgress,
  });

  if (xhrPromise) {
    try {
      await xhrPromise;
    } catch (uploadError) {
      if (doc && String(uploadError.message || '').toLowerCase().includes('mime')) {
        throw new Error('PDF/document uploads require applying the latest Supabase SQL migration (202612110001_multiuser_library_and_profiles.sql).');
      }
      throw uploadError;
    }
  } else {
    const { error: uploadError } = await client.storage.from(BUCKET).upload(objectPath, file, {
      cacheControl: '3600',
      contentType,
      upsert: false,
    });
    if (uploadError) {
      if (doc && String(uploadError.message || '').toLowerCase().includes('mime')) {
        throw new Error('PDF/document uploads require applying the latest Supabase SQL migration (202612110001_multiuser_library_and_profiles.sql).');
      }
      throw uploadError;
    }
  }

  const baseRow = {
    user_id: userId,
    object_path: objectPath,
    original_name: file.name,
    title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
    rel_path: relPath.trim() || null,
    content_type: contentType,
    size_bytes: file.size,
  };
  const extendedRow = {
    ...baseRow,
    file_kind: fileKind,
    folder: folder.trim().slice(0, 80),
    duration_sec: measuredDuration,
  };

  let { data, error } = await client.from('user_videos')
    .insert(extendedRow)
    .select(FULL_FIELDS)
    .single();

  if (error && isMissingColumnError(error)) {
    ({ data, error } = await client.from('user_videos')
      .insert(baseRow)
      .select(LEGACY_FIELDS)
      .single());
  }

  if (error) {
    const { error: cleanupError } = await client.storage.from(BUCKET).remove([objectPath]);
    if (cleanupError) {
      throw new Error(`File metadata save failed (${error.message}); uploaded object cleanup also failed (${cleanupError.message}).`);
    }
    throw error;
  }
  return normalizeRow(data);
}

export async function uploadPrivateVideo(file, opts = {}) {
  return uploadPrivateFile(file, opts);
}

export async function deletePrivateFile(fileId) {
  const userId = await ownerId();
  const client = getSupabaseClient();
  const { data: item, error: readError } = await client.from('user_videos')
    .select('id, user_id, object_path')
    .eq('id', fileId)
    .eq('user_id', userId)
    .maybeSingle();
  if (readError) throw readError;
  if (!item) throw new Error('That file does not belong to this account or no longer exists.');

  const { error: storageError } = await client.storage.from(BUCKET).remove([item.object_path]);
  if (storageError) throw storageError;
  const { error: deleteError } = await client.from('user_videos')
    .delete()
    .eq('id', fileId)
    .eq('user_id', userId);
  if (deleteError) throw deleteError;
}

export async function deletePrivateVideo(videoId) {
  return deletePrivateFile(videoId);
}

async function createSignedUrl(objectPath) {
  const { data, error } = await getSupabaseClient().storage.from(BUCKET)
    .createSignedUrl(objectPath, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function getSignedVideoUrl(relPath) {
  if (!relPath) return null;
  if (relPath.startsWith('cloud:')) {
    return getSignedFileById(relPath.slice(6));
  }
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from('user_videos')
    .select('object_path')
    .eq('user_id', userId)
    .eq('rel_path', relPath)
    .maybeSingle();
  if (error) throw error;
  return data ? createSignedUrl(data.object_path) : null;
}

export async function getSignedFileById(fileId) {
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from('user_videos')
    .select('object_path')
    .eq('id', fileId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('That file does not belong to this account or no longer exists.');
  return createSignedUrl(data.object_path);
}

export async function getSignedVideoById(videoId) {
  return getSignedFileById(videoId);
}
