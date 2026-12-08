/* ============================================================
   settings.js — grouped rows, one control per row, no mystery
   ============================================================ */

import { SETTINGS } from '../data.js';
import { html, pagehead, btn, on, qs } from '../ui.js';
import { toast } from '../chrome.js';
import { getSettingsState, saveSettingsState, pickLocalMediaFolder } from '../store.js';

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
          <div class="gh"><h2>About</h2></div>
          <p class="gd">
            Meridian 2.0.0 · local-first. All study data stays on this machine;
            nothing is uploaded. Backups are written to the configured root.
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
