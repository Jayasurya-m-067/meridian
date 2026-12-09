import { getSupabaseClient, getVerifiedUser } from './auth.js';

const BUCKET = 'meridian-videos';
const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024;
const VIDEO_FIELDS = 'id, user_id, object_path, original_name, title, rel_path, content_type, size_bytes, created_at';

async function ownerId() {
  const { user, verified } = await getVerifiedUser();
  if (!user || !verified) throw new Error('A verified account is required for private video storage.');
  return user.id;
}

export async function listPrivateVideos() {
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from('user_videos')
    .select(VIDEO_FIELDS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function uploadPrivateVideo(file, { title = '', relPath = '' } = {}) {
  if (!(file instanceof File) || !file.size) throw new Error('Choose a non-empty video file.');
  if (!file.type.startsWith('video/')) throw new Error('The selected file must have a video MIME type.');
  if (file.size > MAX_FILE_BYTES) throw new Error('The private video bucket limit is 2 GiB per file.');
  if (relPath && (relPath.startsWith('/') || relPath.split(/[\\/]/).includes('..'))) {
    throw new Error('The course path must be relative and cannot contain parent-directory segments.');
  }

  const userId = await ownerId();
  const client = getSupabaseClient();
  const safeName = file.name.replace(/[\\/\0]/g, '_').slice(-160) || 'video';
  const objectPath = `${userId}/${crypto.randomUUID()}-${safeName}`;
  const { error: uploadError } = await client.storage.from(BUCKET).upload(objectPath, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const row = {
    user_id: userId,
    object_path: objectPath,
    original_name: file.name,
    title: title.trim() || file.name,
    rel_path: relPath.trim() || null,
    content_type: file.type,
    size_bytes: file.size,
  };
  const { data, error } = await client.from('user_videos')
    .insert(row)
    .select(VIDEO_FIELDS)
    .single();
  if (error) {
    const { error: cleanupError } = await client.storage.from(BUCKET).remove([objectPath]);
    if (cleanupError) {
      throw new Error(`Video metadata save failed (${error.message}); uploaded object cleanup also failed (${cleanupError.message}).`);
    }
    throw error;
  }
  return data;
}

export async function deletePrivateVideo(videoId) {
  const userId = await ownerId();
  const client = getSupabaseClient();
  const { data: video, error: readError } = await client.from('user_videos')
    .select('id, user_id, object_path')
    .eq('id', videoId)
    .eq('user_id', userId)
    .maybeSingle();
  if (readError) throw readError;
  if (!video) throw new Error('That video does not belong to this account or no longer exists.');

  const { error: storageError } = await client.storage.from(BUCKET).remove([video.object_path]);
  if (storageError) throw storageError;
  const { error: deleteError } = await client.from('user_videos')
    .delete()
    .eq('id', videoId)
    .eq('user_id', userId);
  if (deleteError) throw deleteError;
}

async function createSignedUrl(objectPath) {
  const { data, error } = await getSupabaseClient().storage.from(BUCKET)
    .createSignedUrl(objectPath, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function getSignedVideoUrl(relPath) {
  if (!relPath) return null;
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from('user_videos')
    .select('object_path')
    .eq('user_id', userId)
    .eq('rel_path', relPath)
    .maybeSingle();
  if (error) throw error;
  return data ? createSignedUrl(data.object_path) : null;
}

export async function getSignedVideoById(videoId) {
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from('user_videos')
    .select('object_path')
    .eq('id', videoId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('That video does not belong to this account or no longer exists.');
  return createSignedUrl(data.object_path);
}
