/* ============================================================
   library.js — private per-user video & PDF/document library
   ============================================================ */

import { QUEUE } from '../data.js';
import { html, raw, icon, ledger, pagehead, empty, on, qs, qsa } from '../ui.js';
import { toast, dialog } from '../chrome.js';
import {
  fmtHMS,
  getPrivateLibraryItems,
  openVideoPlayer,
  refreshPrivateLibrary,
} from '../store.js';
import {
  deletePrivateFile,
  fileExtension,
  getSignedFileById,
  uploadPrivateFile,
} from '../video-storage.js';

const state = {
  kind: 'all', // 'all' | 'video' | 'document'
  q: '',
  busy: false,
};

const ACCEPT_ATTR = [
  'video/*',
  '.pdf', '.doc', '.docx', '.ppt', '.pptx',
  '.xls', '.xlsx', '.csv', '.txt', '.md', '.rtf', '.zip',
].join(',');

function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(2)} GB`;
  if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${n} B`;
}

function findQueueVideo(fileId) {
  return QUEUE.find((v) => v.cloudId === fileId || v.relPath === `cloud:${fileId}`);
}

function openDocumentViewer(item, signedUrl) {
  const ext = fileExtension(item.original_name).toUpperCase() || 'FILE';
  const isPdf = ext === 'PDF' || String(item.content_type || '').includes('pdf');
  const title = item.title || item.original_name || 'Document';
  dialog({
    title,
    subtitle: `${ext} · ${formatBytes(item.size_bytes)}${item.folder ? ` · ${item.folder}` : ''} · Private signed link (1h)`,
    wide: true,
    body: isPdf
      ? html`
          <iframe class="lib-pdf-frame" src="${signedUrl}" title="${title}"></iframe>
        `
      : html`
          <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.6;margin:0 0 var(--s4)">
            Your private ${ext} file is ready. Open it in a new browser tab or download a copy to study locally.
          </p>
        `,
    actions: html`
      <a class="btn btn-ghost" href="${signedUrl}" target="_blank" rel="noopener noreferrer">Open in new tab</a>
      <a class="btn btn-primary" href="${signedUrl}" download="${item.original_name || title}">Download</a>
      <button class="btn btn-ghost" type="button" data-close>Close</button>
    `,
  });
}

export async function render(root) {
  let items = getPrivateLibraryItems();
  try {
    items = await refreshPrivateLibrary();
  } catch (err) {
    // Render cached list if offline or transient error
  }

  function paint() {
    const allItems = getPrivateLibraryItems();
    const videos = allItems.filter((i) => i.file_kind === 'video');
    const docs = allItems.filter((i) => i.file_kind === 'document');
    const totalBytes = allItems.reduce((sum, i) => sum + (Number(i.size_bytes) || 0), 0);
    const watchedVideos = videos.filter((i) => {
      const qv = findQueueVideo(i.id);
      return qv && qv.st === 'done';
    }).length;

    const libLedger = [
      { k: 'Total files', v: String(allItems.length), d: 'private to your account' },
      { k: 'Videos', v: String(videos.length), d: `${watchedVideos} completed` },
      { k: 'PDFs & docs', v: String(docs.length), d: 'study materials' },
      { k: 'Storage used', v: formatBytes(totalBytes), mono: true, d: '2 GiB max per file' },
    ];

    const query = state.q.trim().toLowerCase();
    const filtered = allItems.filter((item) => {
      if (state.kind !== 'all' && item.file_kind !== state.kind) return false;
      if (!query) return true;
      return `${item.title || ''} ${item.original_name || ''} ${item.folder || ''}`.toLowerCase().includes(query);
    });

    root.innerHTML = String(html`
      <div class="page">
        ${pagehead(
          'My Library',
          'Upload your own course videos, PDFs, and study files. Stored privately under your account with zero cross-user access.',
          html`<span class="badge">Private · RLS isolated</span>`
        )}

        ${ledger(libLedger)}

        <section class="lib-upload-card">
          <div class="lib-upload-head">
            <h2>Upload video or study document</h2>
            <span style="font-size:var(--t-xs);color:var(--muted)">MP4, WebM, MOV, MKV · PDF, DOCX, PPTX, XLSX, TXT, MD, CSV, ZIP</span>
          </div>
          <form id="libUploadForm" class="lib-upload-form">
            <div class="fld">
              <label for="libFile">File (max 2 GiB)</label>
              <input id="libFile" name="file" type="file" accept="${ACCEPT_ATTR}" required>
            </div>
            <div class="fld">
              <label for="libTitle">Heading / Title</label>
              <input id="libTitle" name="title" type="text" maxlength="160" placeholder="Write a heading for this video or document">
            </div>
            <div class="fld">
              <label for="libFolder">Course / Folder (optional)</label>
              <input id="libFolder" name="folder" type="text" maxlength="80" placeholder="e.g. Data Science">
            </div>
            <button class="btn btn-primary" type="submit" ${state.busy ? raw('disabled') : ''}>
              ${icon('plus', 14)}<span>${state.busy ? 'Uploading…' : 'Upload'}</span>
            </button>
          </form>
          <div id="libUploadStatus" class="lib-upload-status" aria-live="polite"></div>
        </section>

        <div class="lib-toolbar">
          <div class="seg" role="group" aria-label="File type">
            <button type="button" data-lib-kind="all" aria-pressed="${String(state.kind === 'all')}">All (${allItems.length})</button>
            <button type="button" data-lib-kind="video" aria-pressed="${String(state.kind === 'video')}">Videos (${videos.length})</button>
            <button type="button" data-lib-kind="document" aria-pressed="${String(state.kind === 'document')}">PDFs &amp; Docs (${docs.length})</button>
          </div>
          <div class="field" style="min-width:220px;flex:1;max-width:340px">
            ${icon('search', 13)}
            <input type="search" id="libSearch" value="${state.q}" placeholder="Filter by title, filename, or course…" aria-label="Search library">
          </div>
        </div>

        ${filtered.length ? html`
          <div class="lib-grid">
            ${filtered.map((item) => {
              const isVid = item.file_kind === 'video';
              const ext = fileExtension(item.original_name).toUpperCase() || (isVid ? 'VIDEO' : 'DOC');
              const qv = isVid ? findQueueVideo(item.id) : null;
              const cov = qv ? Math.min(100, qv.cov || 0) : 0;
              const watchLabel = qv && qv.watchSec > 0
                ? `${fmtHMS(qv.watchSec)}${qv.durSec ? ` / ${fmtHMS(qv.durSec)}` : ''}`
                : (item.duration_sec ? fmtHMS(item.duration_sec) : 'Not started');
              return html`
                <article class="lib-card">
                  <div>
                    <div class="lib-card-top">
                      <div class="lib-card-title">${item.title || item.original_name}</div>
                      <span class="lib-kind-tag ${isVid ? 'video' : 'doc'}">${ext}</span>
                    </div>
                    <div class="lib-card-meta">
                      ${formatBytes(item.size_bytes)}${item.folder ? ` · ${item.folder}` : ''}
                    </div>
                  </div>

                  ${isVid ? html`
                    <div class="lib-prog-wrap">
                      <div class="lib-prog-row">
                        <span>${qv?.st === 'done' ? 'Completed' : (qv?.watchSec > 0 ? 'In progress' : 'Ready to watch')}</span>
                        <span>${watchLabel} (${cov.toFixed(0)}%)</span>
                      </div>
                      <div class="lib-prog-track"><div class="lib-prog-bar" style="width:${cov}%"></div></div>
                    </div>
                  ` : ''}

                  <div class="lib-card-acts">
                    ${isVid ? html`
                      <button class="btn btn-primary btn-sm" type="button" data-lib-watch="${item.id}">
                        ${icon('play', 12)}<span>${qv?.watchSec > 0 ? 'Resume' : 'Watch'}</span>
                      </button>
                    ` : html`
                      <button class="btn btn-primary btn-sm" type="button" data-lib-read="${item.id}">
                        ${icon('note', 12)}<span>${ext === 'PDF' ? 'Read PDF' : 'Open file'}</span>
                      </button>
                    `}
                    <button class="btn btn-ghost btn-sm" type="button" data-lib-delete="${item.id}">Delete</button>
                  </div>
                </article>
              `;
            })}
          </div>
        ` : empty(
          'folder',
          allItems.length ? 'No matching files' : 'Your private library is empty',
          allItems.length
            ? 'Try a different search term or switch the file filter above.'
            : 'Upload your first course video or PDF above to start studying and tracking progress.'
        )}
      </div>
    `);
  }

  paint();

  on(root, 'click', '[data-lib-kind]', (e, btn) => {
    state.kind = btn.dataset.libKind;
    paint();
  });

  on(root, 'input', '#libSearch', (e, inp) => {
    state.q = inp.value;
    paint();
    const next = qs('#libSearch', root);
    if (next) {
      next.focus();
      next.setSelectionRange(next.value.length, next.value.length);
    }
  });

  on(root, 'submit', '#libUploadForm', async (e, form) => {
    e.preventDefault();
    if (state.busy) return;
    const fileInput = qs('#libFile', form);
    const file = fileInput?.files?.[0];
    if (!file) {
      toast('Choose a video or document first', 'My Library');
      return;
    }
    const title = qs('#libTitle', form)?.value || '';
    const folder = qs('#libFolder', form)?.value || '';
    state.busy = true;
    const statusEl = qs('#libUploadStatus', root);
    if (statusEl) statusEl.textContent = `Uploading "${file.name}" (${formatBytes(file.size)})…`;
    const submitBtn = qs('button[type="submit"]', form);
    if (submitBtn) submitBtn.disabled = true;

    try {
      await uploadPrivateFile(file, {
        title,
        folder,
        onProgress: ({ loaded, total, pct }) => {
          if (statusEl) {
            statusEl.textContent = `Uploading "${file.name}" — ${pct}% (${formatBytes(loaded)} / ${formatBytes(total)})`;
          }
        },
      });
      if (statusEl) statusEl.textContent = 'Saving file metadata…';
      await refreshPrivateLibrary();
      toast(`Uploaded "${title.trim() || file.name}" to your private library`, 'My Library');
      state.busy = false;
      paint();
    } catch (err) {
      state.busy = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        const label = submitBtn.querySelector('span');
        if (label) label.textContent = 'Upload';
      }
      if (statusEl) statusEl.textContent = `Upload failed: ${err.message || err}`;
      toast(`Upload failed: ${err.message || err}`, 'My Library');
    }
  });

  on(root, 'click', '[data-lib-watch]', (e, btn) => {
    const fileId = btn.dataset.libWatch;
    const video = findQueueVideo(fileId);
    if (!video) {
      toast('Could not find that video in your queue', 'Playback');
      return;
    }
    openVideoPlayer(video, () => paint());
  });

  on(root, 'click', '[data-lib-read]', async (e, btn) => {
    const fileId = btn.dataset.libRead;
    const item = getPrivateLibraryItems().find((i) => i.id === fileId);
    if (!item) return;
    btn.disabled = true;
    try {
      const signedUrl = await getSignedFileById(fileId);
      openDocumentViewer(item, signedUrl);
    } catch (err) {
      toast(`Could not open file: ${err.message || err}`, 'My Library');
    } finally {
      btn.disabled = false;
    }
  });

  on(root, 'click', '[data-lib-delete]', async (e, btn) => {
    const fileId = btn.dataset.libDelete;
    const item = getPrivateLibraryItems().find((i) => i.id === fileId);
    if (!item) return;
    btn.disabled = true;
    try {
      await deletePrivateFile(fileId);
      await refreshPrivateLibrary();
      toast(`Deleted "${item.title || item.original_name}"`, 'My Library');
      paint();
    } catch (err) {
      btn.disabled = false;
      toast(`Delete failed: ${err.message || err}`, 'My Library');
    }
  });
}
