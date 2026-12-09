/* ============================================================
   chrome.js — sidebar, topbar, theme, focus indicator, toast
   ============================================================ */

import { NAV, USER, FOCUS } from './data.js';
import { html, raw, icon, esc, mount, qs, on, fmtClock } from './ui.js';
import { getCurrentUser } from './auth.js';

function scopedPreferenceKey(key) {
  const user = getCurrentUser();
  return user ? `${key}:${user.id}` : key;
}

/* ---------------- SIDEBAR ---------------- */
export function renderRail(account = null) {
  const rail = qs('#rail');
  const displayName = account?.email || USER.name;
  const initials = account?.email ? account.email.slice(0, 2).toUpperCase() : USER.initials;
  try { if (localStorage.getItem(scopedPreferenceKey('sm-rail')) === 'mini') rail.classList.add('mini'); } catch (e) { /* private mode */ }
  mount(rail, html`
    <div class="brand">
      <div class="mark" aria-hidden="true">M</div>
      <div class="nm">Meridian<small>Strict focus</small></div>
    </div>

    <nav aria-label="Main">
      ${NAV.map((g) => html`
        ${g.group ? html`<div class="grp">${g.group}</div>` : ''}
        ${g.items.map((it) => html`
          <a class="navi" href="#/${it.id}" data-nav="${it.id}" aria-current="false">
            ${icon(it.icon, 15)}<span class="lbl">${it.label}</span>
            ${it.count ? html`<span class="cnt">${it.count}</span>` : ''}
          </a>
        `)}
      `)}
    </nav>

    <div class="foot">
      <a class="usermenu" href="#/settings" aria-label="Account settings for ${displayName}">
        <div class="av" aria-hidden="true">${initials}</div>
        <div class="who"><b>${displayName}</b><span>Account settings</span></div>
      </a>
    </div>
  `);
}

/* ---------------- TOPBAR ---------------- */
export function renderTopbar(crumb = []) {
  const bar = qs('#topbar');
  const focusState = FOCUS.state;
  mount(bar, html`
    <button class="btn btn-quiet btn-icon rail-toggle" type="button" id="railToggle" aria-label="Menu">
      ${icon('menu', 16)}
    </button>

    <div class="crumb">
      <span>Workspace</span><span class="sep">/</span><b>${crumb.join(' / ')}</b>
    </div>

    <div class="tsearch">
      ${icon('search', 13)}
      <input type="search" placeholder="Search videos, notes…" aria-label="Search">
      <span class="kbd">⌘K</span>
    </div>

    <button class="focuspill ${focusState}" type="button" id="focusPill" aria-live="polite"
            aria-label="Focus timer, ${focusState}">
      <span class="led" aria-hidden="true"></span>
      <span>${focusState === 'idle' ? 'Focus idle' : focusState === 'running' ? 'Focusing' : 'Paused'}</span>
      ${focusState !== 'idle' ? html`<span class="tm">${fmtClock(FOCUS.elapsed)}</span>` : ''}
    </button>

    <button class="toggle-theme" type="button" id="themeToggle" aria-label="Switch theme">
      <span class="i-sun">${icon('sun', 14)}</span>
      <span class="i-moon" style="display:none">${icon('moon', 14)}</span>
    </button>
  `);
  syncThemeIcon();
}

/* ---------------- THEME ---------------- */
const KEY = 'sm-theme';

export function currentTheme() {
  return document.documentElement.getAttribute('data-theme') || 'light';
}

export function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem(scopedPreferenceKey(KEY), t); } catch (e) { /* private mode */ }
  syncThemeIcon();
}

function syncThemeIcon() {
  const b = qs('#themeToggle');
  if (!b) return;
  const dark = currentTheme() === 'dark';
  b.querySelector('.i-sun').style.display = dark ? 'none' : 'block';
  b.querySelector('.i-moon').style.display = dark ? 'block' : 'none';
  b.setAttribute('aria-label', dark ? 'Switch to light' : 'Switch to dark');
}

export function initTheme() {
  let t = 'light';
  try { t = localStorage.getItem(scopedPreferenceKey(KEY)) || 'light'; } catch (e) { /* private mode */ }
  document.documentElement.setAttribute('data-theme', t);
}

/* ---------------- ACTIVE NAV ---------------- */
export function setActive(id) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on_ = a.dataset.nav === id;
    a.classList.toggle('on', on_);
    a.setAttribute('aria-current', on_ ? 'page' : 'false');
  });
}

/* ---------------- TOAST ---------------- */
let toastTimer = null;
export function toast(msg, tag = 'Saved') {
  const old = qs('#toast');
  if (old) old.remove();
  clearTimeout(toastTimer);

  const el = document.createElement('div');
  el.id = 'toast';
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = String(html`
    <span class="tag">${tag}</span>
    <span class="msg">${msg}</span>
    <button class="x" type="button" aria-label="Dismiss">${icon('x', 12)}</button>
  `);
  document.body.appendChild(el);
  el.querySelector('.x').addEventListener('click', () => el.remove());
  toastTimer = setTimeout(() => el.remove(), 5200);
}

/* ---------------- DIALOG ---------------- */
export function dialog({ title, sub = '', body = '', confirm = 'Confirm', onConfirm = null }) {
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.innerHTML = String(html`
    <div class="dialog" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="hd">
        <h3>${title}</h3>
        ${sub ? html`<p>${sub}</p>` : ''}
      </div>
      <div class="bd">${raw(body)}</div>
      <div class="ft">
        <button class="btn btn-ghost" type="button" data-close>Cancel</button>
        <button class="btn btn-primary" type="button" data-go>${confirm}</button>
      </div>
    </div>
  `);
  document.body.appendChild(scrim);

  const close = () => { scrim.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc_);

  scrim.addEventListener('click', (e) => { if (e.target === scrim) close(); });
  scrim.querySelector('[data-close]').addEventListener('click', close);
  scrim.querySelector('[data-go]').addEventListener('click', () => {
    if (onConfirm) onConfirm(scrim);
    close();
  });
  const first = scrim.querySelector('input, select, textarea, [data-go]');
  if (first) first.focus();
  return { close, el: scrim };
}

/* ---------------- WIRE CHROME ---------------- */
export function wireChrome() {
  on(document.body, 'click', '#themeToggle', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  });

  on(document.body, 'click', '#focusPill', () => { location.hash = '#/focus'; });

  on(document.body, 'click', '#railToggle', () => {
    const rail = qs('#rail');
    if (window.innerWidth <= 760) {
      rail.classList.toggle('open');
    } else {
      const mini = rail.classList.toggle('mini');
      try { localStorage.setItem(scopedPreferenceKey('sm-rail'), mini ? 'mini' : 'full'); } catch (e) { /* private mode */ }
    }
  });

  /* Global topbar search — Ctrl/Cmd+K focuses, Enter jumps to Study Queue */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const inp = qs('.tsearch input');
      if (inp) inp.focus();
    }
    if (e.key === 'Enter' && document.activeElement && document.activeElement.closest('.tsearch')) {
      const q = document.activeElement.value.trim();
      if (q) {
        sessionStorage.setItem('sm-global-search', q);
        location.hash = '#/queue';
        window.dispatchEvent(new CustomEvent('sm:search', { detail: q }));
      }
    }
    if (e.key === 'Escape') {
      const inp = document.activeElement;
      if (inp && inp.closest('.tsearch')) inp.blur();
    }
  });
}
