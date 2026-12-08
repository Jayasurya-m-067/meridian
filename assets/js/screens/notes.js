/* ============================================================
   notes.js — master/detail, [[backlinks]], @MM:SS jumps, note->card
   ============================================================ */

import { QUEUE } from '../data.js';
import { html, raw, icon, pagehead, btn, empty, on, qs } from '../ui.js';
import { toast, dialog } from '../chrome.js';
import { getNotes, saveNotes, getRevisionState, saveRevisionState, openVideoPlayer, extractCardsFromText } from '../store.js';

const state = { sel: null, q: '', graph: false };

function parseTimestampSec(ts) {
  const parts = ts.replace(/^@/, '').split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

/* Minimal inline markdown + [[backlinks]] + @MM:SS timestamps */
function mdInline(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[\[([^\]]+)\]\]/g, (_, title) =>
      `<a href="#/notes" data-jump-note="${title}" style="color:var(--accent);text-decoration:underline">${title}</a>`)
    .replace(/@(\d{1,2}:\d{2}(?::\d{2})?)/g, (_, ts) => {
      const sec = parseTimestampSec(ts);
      return `<button type="button" class="pill pill-info" data-ts="${sec}" style="cursor:pointer;border:0">@${ts}</button>`;
    });
}

function listHTML() {
  const notes = getNotes();
  if (state.sel === null && notes.length) state.sel = notes[0].id;
  const items = notes.filter((n) => {
    if (!state.q) return true;
    const hay = `${n.title} ${n.excerpt} ${n.tags.join(' ')}`.toLowerCase();
    return hay.includes(state.q.toLowerCase());
  });
  if (!items.length) {
    return String(html`
      <div style="padding:var(--s5) 0">
        <p style="font-size:var(--t-sm);color:var(--muted)">No notes match “${state.q}”.</p>
      </div>
    `);
  }
  return items.map((n) => html`
    <div class="note-item${n.id === state.sel ? ' sel' : ''}" data-note="${n.id}" role="button" tabindex="0">
      <h4>${n.title}</h4>
      <p>${n.excerpt}</p>
      <div class="tags">${n.tags.map((t) => html`<i>${t}</i>`)}</div>
      <div class="when">${n.when} · ${n.track}</div>
    </div>
  `).join('');
}

function findBacklinks(note) {
  const notes = getNotes();
  const needle = `[[${note.title.toLowerCase()}]]`;
  return notes.filter((other) => {
    if (other.id === note.id) return false;
    const text = (other.body || []).map((b) => (typeof b === 'string' ? b : b.callout || b.quote || '')).join(' ').toLowerCase();
    return text.includes(needle);
  });
}

function bodyHTML(n) {
  if (!n) {
    return String(empty('note', 'No note selected', 'Pick a note on the left, or start a new one.'));
  }
  const blocks = (n.body || []).map((b) => {
    if (typeof b === 'string') return `<p>${mdInline(b)}</p>`;
    if (b.h) return `<h3>${b.h}</h3>`;
    if (b.quote) return `<blockquote>${b.quote}</blockquote>`;
    if (b.callout) return `<div class="callout">${mdInline(b.callout)}</div>`;
    return '';
  }).join('');

  const backlinks = findBacklinks(n);
  const linkedVid = n.relPath ? QUEUE.find((v) => v.relPath === n.relPath) : null;

  return String(html`
    <div class="hd">
      <div class="meta">
        <span>${n.track}</span><span>·</span><span>${n.when}</span>
        <span>·</span><span>${n.tags.map((t) => `#${t}`).join(' ')}</span>
        ${linkedVid ? html`<span>·</span><span style="color:var(--accent)">Video: ${linkedVid.t}</span>` : ''}
      </div>
      <h2>${n.title}</h2>
      <div class="acts">
        ${btn('Recall card', { rank: 'ghost', sm: true, icon: 'cards', data: `data-to-card="${n.id}"` })}
        ${btn('Delete', { rank: 'quiet', sm: true, icon: 'trash', data: `data-del-note="${n.id}"` })}
      </div>
    </div>
    <div class="prose">
      ${raw(blocks)}
      ${backlinks.length ? html`
        <div style="margin-top:var(--s6);padding-top:var(--s4);border-top:1px solid var(--hair)">
          <div style="font-size:var(--t-xs);color:var(--muted);text-transform:uppercase;letter-spacing:var(--tr-label);margin-bottom:var(--s2)">Linked from</div>
          <div style="display:flex;flex-wrap:wrap;gap:var(--s2)">
            ${backlinks.map((b) => html`
              <button class="btn btn-ghost btn-sm" type="button" data-note="${b.id}">${b.title}</button>
            `)}
          </div>
        </div>
      ` : ''}
    </div>
  `);
}

function graphHTML() {
  const notes = getNotes();
  const W = 680, H = 420, cx = W / 2, cy = H / 2, R = 155;
  const shown = notes.slice(0, 20);
  const pos = shown.map((n, i) => {
    const a = (i / Math.max(shown.length, 1)) * Math.PI * 2 - Math.PI / 2;
    return { n, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
  });

  const edges = [];
  for (let i = 0; i < pos.length; i++) {
    const a = pos[i];
    const txt = (a.n.body || []).map((b) => (typeof b === 'string' ? b : b.callout || '')).join(' ').toLowerCase();
    for (let j = i + 1; j < pos.length; j++) {
      const b = pos[j];
      const linked = txt.includes(`[[${b.n.title.toLowerCase()}]]`) ||
        (a.n.track && b.n.track && a.n.track.split(' · ')[0] === b.n.track.split(' · ')[0] && Math.abs(i - j) <= 2);
      if (linked) edges.push([a, b]);
    }
  }

  return String(html`
    <div class="hd">
      <div class="meta"><span>Knowledge graph</span><span>·</span><span>${shown.length} notes · ${edges.length} links</span></div>
      <h2>Note connections</h2>
    </div>
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;border:1px solid var(--hair);border-radius:var(--r-sm);background:var(--surface)">
      ${raw(edges.map(([a, b]) => `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="var(--hair-strong)" stroke-width="1.2" />`).join(''))}
      ${raw(pos.map(({ n, x, y }) => {
        const isSel = n.id === state.sel;
        const short = n.title.length > 20 ? n.title.slice(0, 19) + '…' : n.title;
        return `
          <g data-graph-node="${n.id}" style="cursor:pointer">
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isSel ? 9 : 6}" fill="${isSel ? 'var(--accent)' : 'var(--pos)'}" stroke="var(--paper)" stroke-width="2"/>
            <text x="${x.toFixed(1)}" y="${(y + 18).toFixed(1)}" text-anchor="middle" fill="var(--ink-2)" font-size="10" font-family="var(--f-ui)">${short.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
          </g>
        `;
      }).join(''))}
    </svg>
  `);
}

export function render(root) {
  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Notes',
        'Active-recall notes with [[backlinks]], @MM:SS video jumps, and 1-click card export.',
        html`
          ${btn('Graph', { rank: 'ghost', icon: 'tree', data: 'data-toggle-graph' })}
          ${btn('New note', { rank: 'primary', icon: 'plus', data: 'data-new' })}
        `
      )}

      <div class="notes-layout">
        <div class="notes-list">
          <div class="searchbar">
            <div class="field" style="width:100%">
              ${icon('search', 13)}
              <input type="search" id="nSearch" placeholder="Search title, body or tag…" aria-label="Search notes">
            </div>
          </div>
          <div id="noteList">${raw(listHTML())}</div>
        </div>
        <div class="note-read" id="noteRead">${raw(bodyHTML(getNotes().find((n) => n.id === state.sel)))}</div>
      </div>
    </div>
  `);

  const list = qs('#noteList');
  const read = qs('#noteRead');

  function paint() {
    const notes = getNotes();
    list.innerHTML = listHTML();
    read.innerHTML = state.graph ? graphHTML() : bodyHTML(notes.find((n) => n.id === state.sel));
  }

  on(root, 'click', '[data-toggle-graph]', () => {
    state.graph = !state.graph;
    paint();
  });

  on(root, 'click', '[data-graph-node]', (e, g) => {
    state.sel = Number(g.dataset.graphNode);
    state.graph = false;
    paint();
  });

  on(root, 'click', '[data-note]', (e, el) => {
    state.sel = Number(el.dataset.note);
    state.graph = false;
    paint();
  });

  on(root, 'click', '[data-jump-note]', (e, el) => {
    e.preventDefault();
    const targetTitle = (el.dataset.jumpNote || '').toLowerCase();
    const match = getNotes().find((n) => n.title.toLowerCase() === targetTitle);
    if (!match) return toast(`Note "<b>${el.dataset.jumpNote}</b>" not found`, 'Notes');
    state.sel = match.id;
    paint();
  });

  on(root, 'click', '[data-ts]', (e, el) => {
    const sec = Number(el.dataset.ts || 0);
    const curNote = getNotes().find((n) => n.id === state.sel);
    const vid = (curNote?.relPath && QUEUE.find((v) => v.relPath === curNote.relPath))
      || (curNote?.track?.startsWith('DA') && QUEUE.find((v) => v.track === 'DA'))
      || QUEUE[0];
    if (!vid) return toast('No video linked to this note', 'Notes');
    openVideoPlayer(vid, { seekSec: sec });
  });

  on(root, 'click', '[data-to-card]', (e, el) => {
    const n = getNotes().find((x) => String(x.id) === el.dataset.toCard);
    if (!n) return;
    const textLines = (n.body || []).filter((b) => typeof b === 'string');
    const rawBody = textLines[0] || n.excerpt || n.title;
    const hasCloze = /\{\{.+?\}\}/.test(rawBody);
    const question = hasCloze ? rawBody : `${n.title}: {{${rawBody.slice(0, 120)}}}`;

    const rev = getRevisionState();
    rev.cards.push({
      id: Date.now(),
      bucket: 'new',
      type: 'Cloze',
      source: `Notes · ${n.title}`,
      question,
      explain: `From note: ${n.title}`,
    });
    saveRevisionState();
    toast(`Created Cloze card from <b>${n.title}</b>`, 'Revision');
  });

  let tmr = null;
  root.addEventListener('input', (e) => {
    if (e.target.id !== 'nSearch') return;
    clearTimeout(tmr);
    tmr = setTimeout(() => { state.q = e.target.value.trim(); list.innerHTML = listHTML(); }, 120);
  });

  on(root, 'click', '[data-new]', () => {
    dialog({
      title: 'New note',
      sub: 'Use [[Note Title]] for backlinks, @MM:SS for video jumps, and {{term}} for Cloze.',
      body: String(html`
        <div class="formrow">
          <label for="ntitle">Title</label>
          <input id="ntitle" placeholder="What did you learn?" autofocus>
        </div>
        <div class="formrow">
          <label for="nvid">Link video (optional, for @MM:SS jumps)</label>
          <select id="nvid">
            <option value="">— No linked video —</option>
            ${html`${QUEUE.slice(0, 120).map((v) => html`<option value="${v.relPath}">[${v.track}] ${v.n} · ${v.t}</option>`)}`}
          </select>
        </div>
        <div class="formrow">
          <label for="nbody">Note</label>
          <textarea id="nbody" placeholder="Write in your own words. Example: At @12:30 we saw {{L1 regularisation}} zeroes weights. See [[Window functions: the frame is the whole point]]."></textarea>
        </div>
        <div class="formrow">
          <label for="ntags">Tags</label>
          <input id="ntags" placeholder="sql, patterns">
        </div>
      `),
      confirm: 'Save note',
      onConfirm: (s) => {
        const title = qs('#ntitle', s).value.trim() || 'Untitled note';
        const body = qs('#nbody', s).value.trim() || '—';
        const relPath = qs('#nvid', s).value || '';
        const tags = qs('#ntags', s).value.split(',').map((t) => t.trim()).filter(Boolean);
        const notes = getNotes();
        notes.unshift({
          id: Date.now(),
          title,
          tags: tags.length ? tags : ['untagged'],
          when: 'Just now',
          track: relPath ? (QUEUE.find((v) => v.relPath === relPath)?.track || 'Linked') : 'Study note',
          relPath: relPath || undefined,
          excerpt: body.slice(0, 120),
          body: body.split(/\n+/).filter(Boolean),
        });
        saveNotes();
        const extracted = extractCardsFromText(body, `Notes · ${title}`);
        state.sel = notes[0].id;
        state.graph = false;
        paint();
        toast(`Saved <b>${title}</b>${extracted ? ` + ${extracted} card` : ''}`, 'Notes');
      },
    });
  });

  on(root, 'click', '[data-del-note]', (e, b) => {
    const notes = getNotes();
    const id = Number(b.dataset.delNote);
    const idx = notes.findIndex((n) => n.id === id);
    if (idx === -1) return;
    notes.splice(idx, 1);
    saveNotes();
    state.sel = notes[0] ? notes[0].id : null;
    paint();
    toast('Deleted note', 'Notes');
  });
}
