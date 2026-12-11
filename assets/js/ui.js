/* ============================================================
   ui.js — DOM helpers, icons, formatters.
   No framework. Every screen module imports from here.
   ============================================================ */

/** Tagged template → HTML string, auto-escaping interpolations.
 *  Use html`...` for markup and raw()` for trusted fragments. */
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

class Raw {
  constructor(v) { this.v = v; }
  toString() { return this.v; }
}
export const raw = (s) => new Raw(s);

export function html(strings, ...values) {
  let out = '';
  strings.forEach((str, i) => {
    out += str;
    if (i < values.length) {
      const v = values[i];
      if (v == null || v === false) out += '';
      else if (v instanceof Raw) out += v.v;
      else if (Array.isArray(v)) out += v.map((x) => (x instanceof Raw ? x.v : esc(x))).join('');
      else out += esc(v);
    }
  });
  return new Raw(out);
}

/** Mount a Raw template into an element. */
export function mount(el, template) {
  el.innerHTML = String(template);
  return el;
}

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ------------------------------------------------------------
   ICONS — 16px grid, 1.6 stroke, currentColor.
   One set, no mixing. Missing icon = a design bug.
   ------------------------------------------------------------ */
const P = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  tree: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M5 16v-2h14v2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  note: '<path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
  cards: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M7 6V4a1 1 0 011-1h11a2 2 0 012 2v11a1 1 0 01-1 1h-2"/>',
  chart: '<path d="M3 21h18M6 17v-5M11 17V7M16 17v-8M21 17V4"/>',
  'grid-cal': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 4v3M16 4v3"/><circle cx="8" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M22 12h-3M5 12H2M19.1 4.9l-2.1 2.1M7 17l-2.1 2.1M19.1 19.1L17 17M7 7L4.9 4.9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.5-4.5"/>',
  play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor" stroke="none"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  chevdown: '<path d="M6 9l6 6 6-6"/>',
  chevleft: '<path d="M15 6l-6 6 6 6"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 6l4 4"/>',
  download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4 2v-8z"/>',
  arrowup: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowdown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  arrowright: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  book: '<path d="M4 4h8a4 4 0 014 4v13"/><path d="M4 4v17h8M20 4h-4a4 4 0 00-4 4v13"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  link: '<path d="M10 13a4 4 0 006 .4l2-2a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 11a4 4 0 00-6-.4l-2 2A4 4 0 0012 18l1-1"/>',
  refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 5v6h-6"/>',
  play_circle: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z" fill="currentColor" stroke="none"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
};

export function icon(name, size = 16, cls = '') {
  const d = P[name] || P.grid;
  return raw(
    `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ` +
    `aria-hidden="true" focusable="false">${d}</svg>`
  );
}

/* ------------------------------------------------------------
   FORMATTERS
   ------------------------------------------------------------ */
/** 2160 → "36:00" ; 14400 → "4:00:00" */
export function fmtClock(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Server-style HH:MM:SS from seconds. */
export function fmtHMS(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function fmtPct(n, digits = 1) {
  return `${Number(n).toFixed(digits)}%`;
}

/** 0.46 → "0.46 h" ; 1.2 → "1.20 h" */
export function fmtHours(n) {
  return `${Number(n).toFixed(2)} h`;
}

export const STATUS = {
  progress:   { cls: 'pill-info', label: 'In progress' },
  incomplete: { cls: 'pill-mute', label: 'Incomplete' },
  scheduled:  { cls: 'pill-warn', label: 'Scheduled' },
  done:       { cls: 'pill-pos',  label: 'Complete' },
  due:        { cls: 'pill-warn', label: 'Due today' },
  interrupted:{ cls: 'pill-warn', label: 'Interrupted' },
  completed:  { cls: 'pill-pos',  label: 'Completed' },
};

export function pill(status) {
  const s = STATUS[status] || STATUS.incomplete;
  return raw(`<span class="pill ${s.cls}">${esc(s.label)}</span>`);
}

/** Ledger strip — the signature component. */
export function ledger(cells, { hero = false } = {}) {
  return html`
    <div class="ledger${hero ? ' hero' : ''}" role="list">
      ${cells.map((c, i) => html`
        <div class="cell${hero && i === 0 ? ' lead' : ''}" role="listitem">
          <span class="k">${c.k}</span>
          <span class="v${c.mono ? ' mono' : ''}">${c.v}${c.u ? raw(`<span class="u">${esc(c.u)}</span>`) : ''}</span>
          ${c.d ? html`<span class="d">${c.alert ? raw(`<em class="down">${esc(c.d)}</em>`) : esc(c.d)}</span>` : ''}
        </div>
      `)}
    </div>
  `;
}

export function pagehead(title, sub, actions = null) {
  return html`
    <header class="pagehead">
      <div class="ttl">
        <h1>${title}</h1>
        ${sub ? html`<p class="sub">${sub}</p>` : ''}
      </div>
      ${actions ? html`<div class="acts">${actions}</div>` : ''}
    </header>
  `;
}

export function sechead(title, note = '', right = null) {
  return html`
    <div class="sechead">
      <h2>${title}</h2>
      ${note ? html`<span class="note">${note}</span>` : ''}
      ${right ? html`<div class="right">${right}</div>` : ''}
    </div>
  `;
}

export function empty(glyph, title, body, actions = null) {
  return html`
    <div class="empty">
      <div class="glyph">${icon(glyph, 16)}</div>
      <h3>${title}</h3>
      <p>${body}</p>
      ${actions ? html`<div class="do">${actions}</div>` : ''}
    </div>
  `;
}

export function btn(label, { rank = 'ghost', icon: ic = null, sm = false, data = '', aria = '' } = {}) {
  return html`
    <button class="btn btn-${rank}${sm ? ' btn-sm' : ''}" type="button" ${raw(data)} ${raw(aria)}>
      ${ic ? icon(ic, sm ? 12 : 14) : ''}<span>${label}</span>
    </button>
  `;
}

/* Tiny delegated event helper */
export function on(root, event, selector, handler) {
  root.addEventListener(event, (e) => {
    const t = e.target.closest(selector);
    if (t && root.contains(t)) handler(e, t);
  });
}
