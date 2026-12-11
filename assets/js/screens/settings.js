/* ============================================================
   settings.js — grouped rows, browser-truthful storage & backup
   ============================================================ */

import { SETTINGS, QUEUE } from '../data.js';
import { html, pagehead, btn, on } from '../ui.js';
import { toast } from '../chrome.js';
import {
  getSettingsState,
  getWorkspaceSnapshot,
  saveSettingsState,
  pickLocalMediaFolder,
} from '../store.js';
import { claimUsername, getCurrentUser, getUserProfile, getVerifiedUser, signOut } from '../auth.js';
import { exportAllVaultNotes } from '../modules/vault/vault-cloud.js';
import { createWorkspaceExport } from '../workspace-export.js';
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
    const isOn = row.setting === 'focusGuard'
      ? !!saved.focusGuard
      : saved.switches && key in saved.switches ? saved.switches[key] : !!row.on;
    ctl = html`
      <button class="switch" type="button" role="switch" aria-checked="${String(isOn)}"
              aria-labelledby="${id}-l" data-switch="${key}"></button>
    `;
  } else if (row.type === 'number') {
    const val = row.setting === 'threshold'
      ? (saved.threshold || row.value)
      : row.setting === 'playbackRate'
        ? (saved.playbackRate || row.value)
        : (saved.numbers && key in saved.numbers ? saved.numbers[key] : row.value);
    ctl = html`
      <div class="numfield">
        <input type="number" value="${val}" min="${row.min}" max="${row.max}" step="${row.step}"
               aria-labelledby="${id}-l" data-num="${key}">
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
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Settings',
        'Personal playback, progress and focus preferences.',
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
                ${g.actions.map((a) => btn(a.label, { rank: a.primary ? 'primary' : 'ghost', data: a.label === 'Scan now' ? 'data-scan-now' : 'data-save-all' }))}
              </div>
            ` : ''}
          </section>
        `)}

        <section class="setgroup">
          <div class="gh"><h2>AI spending controls</h2><span class="badge">Cost control</span></div>
          <p class="gd">Local-only mode uses your private notes without calling a model provider. AI-assisted mode sends retrieved excerpts to the configured server-side provider and may incur usage charges.</p>
          <div class="setrow">
            <div class="lab"><b>Ask mode</b><span>Local-only is the default. Change this only when you want model-generated responses.</span></div>
            <div class="ctl">
              <select id="askAiMode" class="select" data-ai-mode aria-label="Ask AI spending mode">
                <option value="local" ${saved.askAiMode === 'ai' ? '' : 'selected'}>Local-only · no provider calls</option>
                <option value="ai" ${saved.askAiMode === 'ai' ? 'selected' : ''}>AI-assisted · provider usage may cost</option>
              </select>
            </div>
          </div>
        </section>

        <section class="setgroup">
          <div class="gh"><h2>Curriculum</h2><span class="badge">Workspace</span></div>
          <p class="gd">New accounts start with a clean library for your own uploaded videos and PDFs. Turn this on if you also want the built-in Data Analytics &amp; ML sample syllabus in Study Queue.</p>
          <div class="setrow">
            <div class="lab"><b>Sample DA/ML curriculum</b><span>Optional pre-indexed sample track alongside your private uploads.</span></div>
            <div class="ctl">
              <button type="button" class="switch" role="switch" aria-checked="${String(!!saved.showSampleCourse)}" data-sample-course aria-label="Show sample DA/ML curriculum"></button>
            </div>
          </div>
        </section>

        <section class="setgroup">
          <div class="gh"><h2>Local media</h2><span class="badge">This device</span></div>
          <p class="gd">Choose a local video folder for playback. Browser access is temporary and must be granted again after reloading the page; files are not uploaded.</p>
          <div class="setrow">
            <div class="lab"><b>Video folder</b><span id="localMediaStatus">No folder selected for this page session.</span></div>
            <div class="ctl">
              <button class="btn btn-ghost btn-sm" type="button" data-browse-local>Choose folder…</button>
            </div>
          </div>
        </section>

        <section class="setgroup">
          <div class="gh"><h2>Account</h2><span class="badge">Verified</span></div>
          <p class="gd">Your workspace is private to this verified account and stored under its Supabase user ID.</p>
          <div class="setrow">
            <div class="lab"><b>Signed in</b><span>${account?.email || 'Verified account'}</span></div>
            <div class="ctl">
              <a class="btn btn-ghost btn-sm" href="#/library">My Library</a>
              <button class="btn btn-ghost btn-sm" type="button" data-signout>Sign out</button>
            </div>
          </div>
          <div class="setrow">
            <div class="lab"><b>Username</b><span id="usernameStatus">Set a unique username so you can sign in with username + password.</span></div>
            <div class="ctl">
              <div class="pathfield" style="max-width:340px">
                <input type="text" id="usernameInput" class="inp" pattern="[a-zA-Z0-9_]{3,30}" placeholder="e.g. surya_01" style="min-width:160px">
                <button class="btn btn-ghost btn-sm" type="button" data-save-username>Save</button>
              </div>
            </div>
          </div>
          <div class="setrow">
            <div class="lab">
              <b>Export account data</b>
              <span>Prepare a JSON copy of workspace state, private Vault notes and video metadata. Video files themselves are not included.</span>
            </div>
            <div class="ctl">
              <button class="btn btn-ghost btn-sm" type="button" data-prepare-export>Prepare export</button>
              <a class="btn btn-ghost btn-sm" id="workspaceExportDownload" hidden download="meridian-workspace.json">Download JSON</a>
            </div>
          </div>
          <p id="workspaceExportStatus" class="gd" aria-live="polite"></p>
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
              <b>Workspace sync</b>
              <span>Changes sync to this verified account. The local server backup endpoint is not used for cloud workspaces.</span>
            </div>
            <div class="ctl">
              <span class="badge">Supabase</span>
            </div>
          </div>
          <div class="setrow">
            <div class="lab">
              <b>Keyboard shortcuts</b>
              <span><kbd>${isMac ? '⌘K' : 'Ctrl+K'}</kbd> search · <kbd>Shift+K</kbd> command palette · <kbd>Esc</kbd> close · <kbd>T</kbd> jump to today (Planner &amp; Calendar)</span>
            </div>
            <div class="ctl"></div>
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
    const row = SETTINGS[gi].rows[ri];
    if (row.setting === 'focusGuard') {
      saved.focusGuard = next;
    } else {
      if (!saved.switches) saved.switches = {};
      saved.switches[key] = next;
    }
    saveSettingsState();
    toast(`${row.label} <b>${next ? 'on' : 'off'}</b>`, 'Settings');
  });

  root.addEventListener('change', (e) => {
    const aiModeInput = e.target.closest('[data-ai-mode]');
    if (aiModeInput) {
      saved.askAiMode = aiModeInput.value === 'ai' ? 'ai' : 'local';
      saveSettingsState();
      toast(`Ask mode set to <b>${saved.askAiMode === 'ai' ? 'AI-assisted' : 'local-only'}</b>`, 'Settings');
      return;
    }

    const numInp = e.target.closest('[data-num]');
    if (!numInp) return;
    const key = numInp.dataset.num;
    const [gi, ri] = key.split('-').map(Number);
    const row = SETTINGS[gi].rows[ri];
    const entered = Number(numInp.value);
    const val = Number.isFinite(entered)
      ? Math.max(row.min, Math.min(row.max, entered))
      : row.value;
    numInp.value = String(val);
    if (row.setting === 'threshold') {
      saved.threshold = val;
    } else if (row.setting === 'playbackRate') {
      saved.playbackRate = val;
    } else {
      if (!saved.numbers) saved.numbers = {};
      saved.numbers[key] = val;
    }
    saveSettingsState();
    toast(`${row.label} saved`, 'Settings');
  });

  on(root, 'click', '[data-save-all]', () => {
    saveSettingsState();
    toast('All settings saved', 'Settings');
  });

  on(root, 'click', '[data-sample-course]', (e, b) => {
    const next = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(next));
    saved.showSampleCourse = next;
    saveSettingsState(saved);
    toast(next ? 'Sample DA/ML curriculum enabled in Study Queue' : 'Sample curriculum hidden — showing your private library only', 'Workspace');
  });

  getUserProfile().then((profile) => {
    const inp = qs('#usernameInput', root);
    const status = qs('#usernameStatus', root);
    if (profile?.username && inp) {
      inp.value = profile.username;
      if (status) status.textContent = `Signed in as @${profile.username}. You can log in with this username and your password.`;
    }
  }).catch(() => {});

  on(root, 'click', '[data-save-username]', async (e, button) => {
    const inp = qs('#usernameInput', root);
    const status = qs('#usernameStatus', root);
    const val = (inp?.value || '').trim().toLowerCase();
    if (!val) { toast('Enter a username first', 'Account'); return; }
    button.disabled = true;
    try {
      const savedName = await claimUsername(val);
      if (status) status.textContent = `Username @${savedName} saved. You can now sign in with your username and password.`;
      toast(`Username @${savedName} saved`, 'Account');
    } catch (err) {
      toast(`Could not save username: ${err.message || err}`, 'Account');
    } finally {
      button.disabled = false;
    }
  });

  on(root, 'click', '[data-signout]', async () => {
    try {
      await signOut();
    } catch (err) {
      toast(`Sign out failed: ${err.message || err}`, 'Account');
    }
  });

  let exportUrl = null;
  on(root, 'click', '[data-prepare-export]', async (e, button) => {
    const status = qs('#workspaceExportStatus', root);
    const download = qs('#workspaceExportDownload', root);
    button.disabled = true;
    status.textContent = 'Preparing your account export…';
    download.hidden = true;

    try {
      const { user, verified } = await getVerifiedUser();
      if (!user || !verified) throw new Error('Sign in with a verified account before exporting.');
      const snapshot = getWorkspaceSnapshot();
      if (snapshot.userId !== user.id) throw new Error('The active workspace does not match the signed-in account.');

      const [vaultNotes, videos] = await Promise.all([
        exportAllVaultNotes(user.id),
        listPrivateVideos(),
      ]);
      const current = await getVerifiedUser();
      if (!current.user || !current.verified || current.user.id !== user.id
        || getWorkspaceSnapshot().userId !== user.id) {
        throw new Error('The signed-in account changed during export. Please try again.');
      }

      const payload = createWorkspaceExport({
        account: user,
        state: snapshot.state,
        vaultNotes,
        videos,
      });
      if (exportUrl) URL.revokeObjectURL(exportUrl);
      exportUrl = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      }));
      const day = new Date().toISOString().slice(0, 10);
      download.href = exportUrl;
      download.download = `meridian-workspace-${day}.json`;
      download.hidden = false;
      status.textContent = 'Export prepared. Choose Download JSON to save it to this device.';
      toast('Account export prepared', 'Account');
    } catch (err) {
      status.textContent = `Export failed: ${err.message || err}`;
      toast(`Export failed: ${err.message || err}`, 'Account');
    } finally {
      button.disabled = false;
    }
  });

  on(root, 'click', '#workspaceExportDownload', () => {
    const url = exportUrl;
    if (!url) return;
    setTimeout(() => {
      URL.revokeObjectURL(url);
      if (exportUrl === url) {
        exportUrl = null;
        const download = qs('#workspaceExportDownload', root);
        if (download) download.hidden = true;
      }
    }, 1000);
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

  on(root, 'click', '[data-browse-local]', async () => {
    try {
      const name = await pickLocalMediaFolder();
      qs('#localMediaStatus', root).textContent = `Selected: ${name} (until this page is reloaded).`;
      toast(`Selected local folder <b>${name}</b> for browser playback`, 'Settings');
    } catch (err) {
      if (err.name === 'AbortError') return;
      toast(err.message || 'Local folder selection is unavailable in this browser.', 'Settings');
    }
  });

}
