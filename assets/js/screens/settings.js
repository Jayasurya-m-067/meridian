/* ============================================================
   settings.js — grouped rows, one control per row, no mystery
   ============================================================ */

import { SETTINGS } from '../data.js';
import { html, pagehead, btn, on, qs } from '../ui.js';
import { toast } from '../chrome.js';
import { getSettingsState, saveSettingsState, pickLocalMediaFolder } from '../store.js';
import { getCurrentUser, signOut } from '../auth.js';
import {
  deletePrivateVideo,
  getSignedVideoById,
  listPrivateVideos,
  uploadPrivateVideo,
} from '../video-storage.js';

function rowHTML(row, gi, ri, saved) {
  const id = `s-${gi}-${ri}`;
  const key = `${gi}-${ri}`;
  let ctl = '';

  if (row.type === 'path') {
    ctl = html`
      <div class="pathfield">
        <div class="inp${row.set ? '' : ' empty'}">${row.set ? row.value : row.hint}</div>
        <button class="btn btn-ghost btn-sm" type="button" data-browse="${id}">Browse…</button>
      </div>
    `;
  } else if (row.type === 'switch') {
    const isOn = saved.switches && key in saved.switches ? saved.switches[key] : !!row.on;
    ctl = html`
      <button class="switch" type="button" role="switch" aria-checked="${String(isOn)}"
              aria-labelledby="${id}-l" data-switch="${key}"></button>
    `;
  } else if (row.type === 'number') {
    const val = row.label === 'Completion threshold'
      ? (saved.threshold || row.value)
      : (saved.numbers && key in saved.numbers ? saved.numbers[key] : row.value);
    ctl = html`
      <div class="numfield">
        <input type="number" value="${val}" aria-labelledby="${id}-l" data-num="${key}">
        <span>${row.unit}</span>
      </div>
    `;
  }

  return html`
    <div class="setrow">
      <div class="lab">
        <b id="${id}-l">${row.label}</b>
        <span>${row.hint}</span>
      </div>
      <div class="ctl">${ctl}</div>
    </div>
  `;
}

export function render(root) {
  const saved = getSettingsState();
  const account = getCurrentUser();
  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Settings',
        'Directories, thresholds and the focus rules that hold you to them.',
        html`${btn('Save all', { rank: 'primary', data: 'data-save-all' })}`
      )}

      <div class="settings">
        ${SETTINGS.map((g, gi) => html`
          <section class="setgroup">
            <div class="gh">
              <h2>${g.title}</h2>
              ${g.badge ? html`<span class="badge">${g.badge}</span>` : ''}
            </div>
            <p class="gd">${g.desc}</p>
            ${g.rows.map((row, ri) => rowHTML(row, gi, ri, saved))}
            ${g.actions.length ? html`
              <div class="flex" style="margin-top:var(--s4);gap:var(--s2)">
                ${g.actions.map((a) => btn(a.label, { rank: a.primary ? 'primary' : 'ghost', data: a.label === 'Scan now' ? 'data-scan-now' : '' }))}
              </div>
            ` : ''}
          </section>
        `)}

        <section class="setgroup">
          <div class="gh"><h2>Account</h2><span class="badge">Verified</span></div>
          <p class="gd">Your workspace is private to this verified account and stored under its Supabase user ID.</p>
          <div class="setrow">
            <div class="lab"><b>Signed in</b><span>${account?.email || 'Verified account'}</span></div>
            <div class="ctl">
              <button class="btn btn-ghost btn-sm" type="button" data-signout>Sign out</button>
            </div>
          </div>
          <div class="setrow">
            <div class="lab"><b>Private videos</b><span>Uploaded files are stored in the private account bucket. Maximum 2 GiB per file.</span></div>
            <div class="ctl"><span id="cloudVideoCount" class="muted">Loading…</span></div>
          </div>
          <form id="cloudVideoUpload" class="cloud-video-form">
            <div class="formrow">
              <label for="cloudVideoFile">Video file</label>
              <input id="cloudVideoFile" name="file" type="file" accept="video/*" required>
            </div>
            <div class="formrow">
              <label for="cloudVideoTitle">Title</label>
              <input id="cloudVideoTitle" name="title" type="text" maxlength="160" placeholder="Optional display title">
            </div>
            <div class="formrow">
              <label for="cloudVideoPath">Course path</label>
              <input id="cloudVideoPath" name="relPath" type="text" maxlength="500" placeholder="Optional indexed relative path">
            </div>
            <button class="btn btn-primary" type="submit">Upload private video</button>
          </form>
          <div id="cloudVideoList" class="cloud-video-list" aria-live="polite">Loading private videos…</div>
        </section>

        <section class="setgroup">
          <div class="gh"><h2>About</h2></div>
          <p class="gd">
            Meridian · account-based workspace. Study data syncs to your private Supabase account;
            local media remains on this device unless you upload it.
          </p>
          <div class="setrow">
            <div class="lab">
              <b>Data location</b>
              <span>Where the study database and backups live.</span>
            </div>
            <div class="ctl">
              <div class="pathfield" style="max-width:320px">
                <div class="inp">%APPDATA%\Meridian</div>
                <button class="btn btn-ghost btn-sm" type="button" data-backup-now>Backup now</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `);

  on(root, 'click', '[data-switch]', (e, b) => {
    const next = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(next));
    const key = b.dataset.switch;
    const [gi, ri] = key.split('-').map(Number);
    if (!saved.switches) saved.switches = {};
    saved.switches[key] = next;
    saveSettingsState();
    toast(`${SETTINGS[gi].rows[ri].label} <b>${next ? 'on' : 'off'}</b>`, 'Settings');
  });

  root.addEventListener('change', (e) => {
    const numInp = e.target.closest('[data-num]');
    if (!numInp) return;
    const key = numInp.dataset.num;
    const [gi, ri] = key.split('-').map(Number);
    const val = Number(numInp.value);
    if (SETTINGS[gi].rows[ri].label === 'Completion threshold') {
      saved.threshold = Math.max(10, Math.min(100, val || 90));
    } else {
      if (!saved.numbers) saved.numbers = {};
      saved.numbers[key] = val;
    }
    saveSettingsState();
    toast(`${SETTINGS[gi].rows[ri].label} saved`, 'Settings');
  });

  on(root, 'click', '[data-save-all]', () => {
    saveSettingsState();
    toast('All settings saved', 'Settings');
  });

  on(root, 'click', '[data-signout]', async () => {
    try {
      await signOut();
    } catch (err) {
      toast(`Sign out failed: ${err.message || err}`, 'Account');
    }
  });

  const videoList = qs('#cloudVideoList', root);
  const videoCount = qs('#cloudVideoCount', root);
  async function refreshPrivateVideos() {
    try {
      const videos = await listPrivateVideos();
      videoCount.textContent = `${videos.length} file${videos.length === 1 ? '' : 's'}`;
      videoList.innerHTML = videos.length ? String(html`
        <div class="rows">
          ${videos.map((video) => html`
            <div class="row cloud-video-row">
              <div class="body">
                <div class="t">${video.title}</div>
                <div class="m">${video.original_name}${video.rel_path ? ` · ${video.rel_path}` : ''} · ${(video.size_bytes / 1048576).toFixed(1)} MB</div>
              </div>
              <div class="r">
                <button class="btn btn-quiet btn-sm" type="button" data-video-open="${video.id}">Open</button>
                <button class="btn btn-quiet btn-sm" type="button" data-video-delete="${video.id}">Delete</button>
              </div>
            </div>
          `)}
        </div>
      `) : 'No private videos uploaded yet.';
    } catch (err) {
      videoCount.textContent = 'Unavailable';
      videoList.textContent = `Could not load private videos: ${err.message || err}`;
    }
  }

  on(root, 'submit', '#cloudVideoUpload', async (event) => {
    event.preventDefault();
    const form = event.target;
    const file = qs('#cloudVideoFile', form).files[0];
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      await uploadPrivateVideo(file, {
        title: qs('#cloudVideoTitle', form).value,
        relPath: qs('#cloudVideoPath', form).value,
      });
      form.reset();
      toast('Video uploaded to your private account storage', 'Storage');
      await refreshPrivateVideos();
    } catch (err) {
      toast(`Video upload failed: ${err.message || err}`, 'Storage');
    } finally {
      submit.disabled = false;
    }
  });

  on(root, 'click', '[data-video-open]', async (event, button) => {
    try {
      const url = await getSignedVideoById(button.dataset.videoOpen);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast(`Video could not be opened: ${err.message || err}`, 'Storage');
    }
  });

  on(root, 'click', '[data-video-delete]', async (event, button) => {
    if (!window.confirm('Delete this private video and its cloud object?')) return;
    try {
      await deletePrivateVideo(button.dataset.videoDelete);
      toast('Private video deleted', 'Storage');
      await refreshPrivateVideos();
    } catch (err) {
      toast(`Video deletion failed: ${err.message || err}`, 'Storage');
    }
  });
  refreshPrivateVideos();

  on(root, 'click', '[data-scan-now]', async () => {
    try {
      const res = await fetch('/api/rescan', { method: 'POST' });
      if (res.ok) {
        const info = await res.json();
        toast(`Scanned <b>${info.count} videos</b> (${info.hours} h)`, 'Settings');
        return;
      }
    } catch (e) { /* static */ }
    toast('Rescan requires server.py', 'Settings');
  });

  on(root, 'click', '[data-browse]', async () => {
    try {
      const name = await pickLocalMediaFolder();
      toast(`Connected local folder <b>${name}</b> for browser playback`, 'Settings');
    } catch (err) {
      toast(err.name === 'AbortError' ? 'Folder selection cancelled' : 'Media root is M:\\projecto1 on localhost (or pick folder in Chrome/Edge on HTTPS)', 'Settings');
    }
  });

  on(root, 'click', '[data-backup-now]', async () => {
    try {
      const res = await fetch('/api/backup', { method: 'POST' });
      if (res.ok) {
        const info = await res.json();
        toast(`Backup saved to <b>${info.file}</b>`, 'Backup');
        return;
      }
    } catch (e) { /* static */ }
    toast('Backup requires server.py', 'Backup');
  });
}
