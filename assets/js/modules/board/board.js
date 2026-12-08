/* ============================================================
   board.js — a second lens on the same lesson data.

   Board (kanban) and Table are two views of QUEUE. Nothing is
   duplicated: a card move writes the same `st` field the Study
   Queue and Roadmaps already read, through saveVideoProgress().

   Columns are derived from real state, not invented:
     Not started   st === 'incomplete' && watchSec === 0
     In progress   st === 'progress'
     Done          st === 'done'
     Needs revision st === 'done' && a revision card is overdue
   ============================================================ */

import { QUEUE } from '../../data.js';
import { html, raw, icon, ledger, pagehead, btn, pill, on, qs, qsa } from '../../ui.js';
import { toast } from '../../chrome.js';
import {
  saveVideoProgress, getRevisionState, getTasksForDate, todayISO, getMediaUrl,
} from '../../store.js';
import { downloadCSV } from '../vault/vault-client.js';

const state = {
  view: 'board',        // board | table
  track: 'all',
  q: '',
  sort: { key: 'n', dir: 1 },
  drag: null,
};

const COLUMNS = [
  { id: 'todo', label: 'Not started', hint: 'no watch time' },
  { id: 'doing', label: 'In progress', hint: 'partially watched' },
  { id: 'done', label: 'Done', hint: 'above threshold' },
  { id: 'revise', label: 'Needs revision', hint: 'recall overdue' },
];

/* ---------------- classification ---------------- */

function overdueLessonPaths() {
  const rev = getRevisionState();
  const cards = rev.cards || [];
  const now = Date.now();
  const paths = new Set();
  for (const c of cards) {
    if (!c || !c.source) continue;
    const due = c.due ? Date.parse(c.due) : null;
    const isOverdue = c.bucket === 'overdue' || (due && due < now);
    if (!isOverdue) continue;
    // card.source looks like "DA · 01_Excel" or "Video · <title>"
    const src = String(c.source);
    const hit = QUEUE.find((v) => src.includes(v.track) && src.includes(v.folder))
      || QUEUE.find((v) => src.includes(v.t));
    if (hit) paths.add(hit.relPath);
  }
  return paths;
}

function columnOf(v, overdue) {
  if (v.st === 'done') return overdue.has(v.relPath) ? 'revise' : 'done';
  if (v.st === 'progress' || (v.watchSec || 0) > 0) return 'doing';
  return 'todo';
}

function filtered() {
  const q = state.q.toLowerCase();
  return QUEUE.filter((v) => {
    if (state.track !== 'all' && v.track !== state.track) return false;
    if (q && !`${v.t} ${v.folder} ${v.track} ${v.roadmap || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

/* ---------------- ledger ---------------- */

function computeLedger(rows, overdue) {
  const done = rows.filter((v) => v.st === 'done').length;
  const doing = rows.filter((v) => columnOf(v, overdue) === 'doing').length;
  const todo = rows.filter((v) => columnOf(v, overdue) === 'todo').length;
  const revise = rows.filter((v) => columnOf(v, overdue) === 'revise').length;
  const hours = (rows.reduce((s, v) => s + (v.durSec || 0), 0) / 3600).toFixed(1);
  return [
    { k: 'Lessons', v: String(rows.length), d: `${hours} h of material` },
    { k: 'Not started', v: String(todo), d: 'untouched' },
    { k: 'In progress', v: String(doing), d: 'open' },
    { k: 'Done', v: String(done), d: `${rows.length ? ((done / rows.length) * 100).toFixed(1) : '0.0'}% of view` },
    { k: 'Needs revision', v: String(revise), d: revise ? 'recall overdue' : 'nothing overdue', alert: revise > 0 },
  ];
}

/* ---------------- card ---------------- */

function cardHTML(v) {
  const pct = Math.max(0, Math.min(100, v.cov || 0));
  // Returns Raw, not String: the caller interpolates an array of these into
  // html``, and a plain string would be escaped into visible markup.
  return html`
    <article class="bcard" draggable="true" data-card="${v.id}" tabindex="0"
             aria-label="${v.t}, ${v.st}">
      <div class="bc-top">
        <span class="bc-n">${v.n}</span>
        <span class="bc-track">${v.track}</span>
        ${v.file === 'missing' ? html`<span class="pill pill-neg">Missing</span>` : ''}
      </div>
      <h4 class="bc-t">${v.t}</h4>
      <div class="bc-meta">
        <span class="mono">${v.dur}</span>
        <span class="bc-dot">·</span>
        <span>${v.folder.replace(/^\d+_/, '').replace(/_/g, ' ')}</span>
      </div>
      ${pct > 0 ? html`
        <div class="bc-bar" role="progressbar" aria-valuenow="${Math.round(pct)}"
             aria-valuemin="0" aria-valuemax="100" aria-label="Coverage">
          <i style="width:${pct}%"></i>
        </div>
      ` : ''}
    </article>
  `;
}

/* ---------------- board ---------------- */

function boardHTML(rows, overdue) {
  const byCol = { todo: [], doing: [], done: [], revise: [] };
  for (const v of rows) byCol[columnOf(v, overdue)].push(v);

  return String(html`
    <div class="board" role="list">
      ${COLUMNS.map((c) => html`
        <section class="bcol" data-col="${c.id}" role="listitem" aria-label="${c.label}">
          <header class="bcol-h">
            <span class="bch-l">${c.label}</span>
            <span class="bch-n">${byCol[c.id].length}</span>
          </header>
          <div class="bcol-body" data-drop="${c.id}">
            ${byCol[c.id].length
              ? byCol[c.id].map(cardHTML)
              : html`<div class="bcol-empty">${c.hint}</div>`}
          </div>
        </section>
      `)}
    </div>
  `);
}

/* ---------------- table ---------------- */

const COLS = [
  { key: 'n', label: '#', num: true },
  { key: 't', label: 'Lesson' },
  { key: 'track', label: 'Track' },
  { key: 'folder', label: 'Phase' },
  { key: 'durSec', label: 'Length', num: true },
  { key: 'cov', label: 'Coverage', num: true },
  { key: 'st', label: 'Status' },
];

function sortRows(rows) {
  const { key, dir } = state.sort;
  return [...rows].sort((a, b) => {
    let x = a[key];
    let y = b[key];
    if (key === 'durSec' || key === 'cov') { x = Number(x) || 0; y = Number(y) || 0; }
    else { x = String(x ?? '').toLowerCase(); y = String(y ?? '').toLowerCase(); }
    if (x < y) return -1 * dir;
    if (x > y) return 1 * dir;
    return 0;
  });
}

function tableHTML(rows) {
  const sorted = sortRows(rows);
  return String(html`
    <div class="tblwrap">
      <table class="tbl board-tbl">
        <thead>
          <tr>
            ${COLS.map((c) => html`
              <th scope="col" class="${c.num ? 'num' : ''}">
                <button type="button" class="th-sort" data-sort="${c.key}"
                        aria-sort="${state.sort.key === c.key ? (state.sort.dir === 1 ? 'ascending' : 'descending') : 'none'}">
                  ${c.label}
                  ${state.sort.key === c.key
                    ? icon(state.sort.dir === 1 ? 'arrowup' : 'arrowdown', 10)
                    : ''}
                </button>
              </th>
            `)}
          </tr>
        </thead>
        <tbody>
          ${sorted.map((v) => html`
            <tr data-row="${v.id}">
              <td class="num mono">${v.n}</td>
              <td class="t">${v.t}</td>
              <td><span class="q-trackbadge">${v.track}</span></td>
              <td class="muted">${v.folder.replace(/^\d+_/, '').replace(/_/g, ' ')}</td>
              <td class="num mono">${v.dur}</td>
              <td class="num mono">${(v.cov || 0).toFixed(1)}%</td>
              <td>${v.file === 'missing' ? html`<span class="pill pill-neg">Missing</span>` : pill(v.st)}</td>
            </tr>
          `)}
        </tbody>
      </table>
    </div>
  `);
}

/* ---------------- screen ---------------- */

export function render(root) {
  const overdue = overdueLessonPaths();

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Board',
        'The same lessons as the queue, arranged by where they actually are. Drag a card to change its state.',
        html`
          <div class="seg" role="group" aria-label="View">
            <button type="button" data-view="board" aria-pressed="${String(state.view === 'board')}">Board</button>
            <button type="button" data-view="table" aria-pressed="${String(state.view === 'table')}">Table</button>
          </div>
          <button class="btn btn-ghost" type="button" data-export>${icon('download', 14)}<span>CSV</span></button>
        `
      )}

      <div id="boardLedger"></div>

      <div class="board-bar">
        <div class="seg" role="group" aria-label="Track">
          <button type="button" data-track="all" aria-pressed="${String(state.track === 'all')}">All</button>
          <button type="button" data-track="ML" aria-pressed="${String(state.track === 'ML')}">ML</button>
          <button type="button" data-track="DA" aria-pressed="${String(state.track === 'DA')}">DA</button>
        </div>
        <div class="field grow">
          ${icon('search', 13)}
          <input type="search" id="boardSearch" placeholder="Filter lessons…" aria-label="Filter lessons">
        </div>
      </div>

      <div id="boardStage"></div>
    </div>
  `);

  const stage = qs('#boardStage');
  const ledgerEl = qs('#boardLedger');

  function paint() {
    const rows = filtered();
    ledgerEl.innerHTML = String(ledger(computeLedger(rows, overdue)));
    stage.innerHTML = state.view === 'board' ? boardHTML(rows, overdue) : tableHTML(rows);
    if (state.view === 'board') wireDrag();
  }

  /* ---- drag and drop ---- */

  function wireDrag() {
    qsa('.bcard', stage).forEach((card) => {
      card.addEventListener('dragstart', (e) => {
        state.drag = Number(card.dataset.card);
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(state.drag)); } catch (err) { /* safari */ }
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        qsa('.bcol-body', stage).forEach((b) => b.classList.remove('over'));
      });
      // keyboard equivalent: Enter opens, arrow keys move between columns
      card.addEventListener('keydown', (e) => {
        const v = QUEUE.find((x) => x.id === Number(card.dataset.card));
        if (!v) return;
        if (e.key === 'Enter') { e.preventDefault(); openLesson(v); }
        if (e.key === 'ArrowRight') { e.preventDefault(); moveTo(v, 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); moveTo(v, -1); }
      });
      card.addEventListener('dblclick', () => {
        const v = QUEUE.find((x) => x.id === Number(card.dataset.card));
        if (v) openLesson(v);
      });
    });

    qsa('[data-drop]', stage).forEach((zone) => {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.classList.add('over');
      });
      zone.addEventListener('dragleave', () => zone.classList.remove('over'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('over');
        const id = state.drag ?? Number(e.dataTransfer.getData('text/plain'));
        const v = QUEUE.find((x) => x.id === id);
        if (v) applyColumn(v, zone.dataset.drop);
      });
    });
  }

  function moveTo(v, delta) {
    const order = COLUMNS.map((c) => c.id);
    const cur = order.indexOf(columnOf(v, overdue));
    const next = order[Math.max(0, Math.min(order.length - 1, cur + delta))];
    if (next !== order[cur]) applyColumn(v, next);
  }

  /** Write the column back to the one field the rest of the app reads. */
  function applyColumn(v, col) {
    const before = columnOf(v, overdue);
    if (before === col) return;

    if (col === 'todo') {
      saveVideoProgress(v, 0, 0);
      v.st = 'incomplete';
    } else if (col === 'doing') {
      // a real partial position, not a fake one
      const target = Math.max(1, Math.round((v.durSec || 60) * 0.15));
      saveVideoProgress(v, target, 0);
      v.st = 'progress';
    } else if (col === 'done') {
      saveVideoProgress(v, v.durSec || 1, 0);
      v.st = 'done';
    } else if (col === 'revise') {
      saveVideoProgress(v, v.durSec || 1, 0);
      v.st = 'done';
      const rev = getRevisionState();
      rev.cards = rev.cards || [];
      rev.cards.push({
        id: Date.now(),
        bucket: 'overdue',
        type: 'Recall',
        source: `Video · ${v.t}`,
        question: `What were the main points of {{${v.t}}}?`,
        explain: `Marked for revision from the board.`,
        due: new Date().toISOString().slice(0, 10),
      });
      toast(`<b>${v.t}</b> queued for revision`, 'Board');
    }

    paint();
    toast(`<b>${v.t}</b> → ${COLUMNS.find((c) => c.id === col).label}`, 'Board');
  }

  function openLesson(v) {
    window.dispatchEvent(new CustomEvent('meridian:open-lesson', {
      detail: { path: v.relPath, sec: v.watchSec || 0 },
    }));
    toast(`Opening <b>${v.t}</b>`, 'Board');
  }

  /* ---- events ---- */

  on(root, 'click', '[data-view]', (e, b) => {
    state.view = b.dataset.view;
    qsa('[data-view]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    paint();
  });

  on(root, 'click', '[data-track]', (e, b) => {
    state.track = b.dataset.track;
    qsa('[data-track]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    paint();
  });

  on(root, 'click', '[data-sort]', (e, b) => {
    const key = b.dataset.sort;
    if (state.sort.key === key) state.sort.dir *= -1;
    else state.sort = { key, dir: 1 };
    paint();
  });

  on(root, 'click', '[data-row]', (e, tr) => {
    const v = QUEUE.find((x) => x.id === Number(tr.dataset.row));
    if (v) openLesson(v);
  });

  on(root, 'click', '[data-export]', () => {
    const rows = [['#', 'Lesson', 'Track', 'Phase', 'Length', 'Coverage %', 'Status', 'File']];
    for (const v of filtered()) {
      rows.push([v.n, v.t, v.track, v.folder, v.dur, (v.cov || 0).toFixed(1), v.st, v.relPath]);
    }
    downloadCSV(rows, `meridian-lessons-${todayISO()}.csv`);
    toast('Exported lessons as CSV', 'Export');
  });

  let tmr = null;
  root.addEventListener('input', (e) => {
    if (e.target.id !== 'boardSearch') return;
    clearTimeout(tmr);
    tmr = setTimeout(() => { state.q = e.target.value.trim(); paint(); }, 120);
  });

  paint();
}
