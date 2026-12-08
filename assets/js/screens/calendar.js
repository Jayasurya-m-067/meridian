/* ============================================================
   calendar.js — month grid + daily assigned videos & tasks
   ============================================================ */

import { QUEUE } from '../data.js';
import { html, raw, icon, ledger, pagehead, sechead, btn, pill, empty, on, qs } from '../ui.js';
import { toast, dialog } from '../chrome.js';
import {
  todayISO,
  fmtHMS,
  getTasksForDate,
  addTaskToDate,
  saveTasks,
  getDailyWatchedSec,
  saveVideoProgress,
  openVideoPlayer,
} from '../store.js';

const initToday = todayISO();
const [initY, initM, initD] = initToday.split('-').map(Number);

const state = {
  year: initY,
  month: initM - 1,
  sel: initD,
};

function isoFor(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function selectedISO() {
  return isoFor(state.year, state.month, state.sel);
}

function videosForDate(dateStr) {
  return QUEUE.filter((v) => v.dateStart && dateStr >= v.dateStart && dateStr <= (v.dateEnd || v.dateStart));
}

function monthLabel(y, m) {
  return new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function monthScheduledCount(y, m) {
  const days = new Date(y, m + 1, 0).getDate();
  const seen = new Set();
  for (let d = 1; d <= days; d++) {
    for (const v of videosForDate(isoFor(y, m, d))) seen.add(v.id);
  }
  return seen.size;
}

function isoWeekInfo(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const target = new Date(dt.valueOf());
  const dayNr = (dt.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThu = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
  const week = 1 + Math.ceil((firstThu - target) / 604800000);
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'long' });
  return `${weekday} · week ${week}`;
}

function computeDayLedger(dateStr) {
  const vids = videosForDate(dateStr);
  const tasks = getTasksForDate(dateStr);
  const doneVids = vids.filter((v) => v.st === 'done').length;
  const remVids = vids.length - doneVids;
  const doneTasks = tasks.filter((t) => t.done).length;
  return [
    { k: 'Studied', v: fmtHMS(getDailyWatchedSec(dateStr)), mono: true, d: dateStr },
    { k: 'Videos due', v: String(vids.length), d: `${doneVids} completed` },
    { k: 'Remaining', v: String(remVids), d: 'to finish on date', alert: remVids > 0 && dateStr < initToday },
    { k: 'Tasks', v: String(tasks.length), d: `${doneTasks} done` },
    { k: 'Indexed', v: String(QUEUE.length), u: 'videos', d: 'both tracks' },
  ];
}

function gridHTML() {
  const firstDow = new Date(state.year, state.month, 1).getDay();
  const days = new Date(state.year, state.month + 1, 0).getDate();
  const prevDays = new Date(state.year, state.month, 0).getDate();
  const prevTail = prevDays - firstDow + 1;

  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push({ n: prevTail + i, dim: true });
  for (let d = 1; d <= days; d++) cells.push({ n: d, dim: false });
  while (cells.length % 7 !== 0) cells.push({ n: cells.length - days - firstDow + 1, dim: true });

  const mName = new Date(state.year, state.month, 1).toLocaleDateString('en-US', { month: 'long' });

  return cells.map((cell) => {
    const ev = [];
    let iso = '';
    if (!cell.dim) {
      iso = isoFor(state.year, state.month, cell.n);
      const vids = videosForDate(iso);
      const tasks = getTasksForDate(iso);
      const hasDone = vids.some((v) => v.st === 'done' || v.st === 'progress') || tasks.some((t) => t.done);
      const hasDue = vids.some((v) => v.st !== 'done') || tasks.some((t) => !t.done);
      if (hasDone) ev.push({ type: 'studied' });
      if (hasDue) ev.push({ type: 'task' });
    }
    const isToday = !cell.dim && iso === initToday;
    const isSel = !cell.dim && cell.n === state.sel;
    return html`
      <div class="dy${cell.dim ? ' dim' : ''}${isToday ? ' today' : ''}${isSel ? ' sel' : ''}"
           ${cell.dim ? '' : raw(`data-day="${cell.n}" role="button" tabindex="0"`)}
           aria-label="${cell.dim ? '' : `${mName} ${cell.n}`}">
        <span class="n">${cell.n}</span>
        ${ev.length ? html`
          <div class="ev">
            ${ev.map((e) => html`<i class="${e.type}"></i>`)}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function dayHTML() {
  const dateStr = selectedISO();
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayTitle = new Date(y, m - 1, d).toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
  const vids = videosForDate(dateStr);
  const tasks = getTasksForDate(dateStr);

  return String(html`
    <div class="day-head">
      <h3>${dayTitle}</h3>
      <span class="wk">${isoWeekInfo(dateStr)}</span>
      <span style="margin-left:auto">${btn('Add task', { rank: 'ghost', sm: true, icon: 'plus', data: 'data-add-cal' })}</span>
    </div>
    ${!vids.length && !tasks.length
      ? empty(
          'calendar',
          `No videos scheduled for ${dateStr}`,
          'Assign a video or custom task using Add task.',
          html`<button class="btn btn-ghost btn-sm" type="button" data-add-cal>${icon('plus', 13)}<span>Add task</span></button>`
        )
      : html`
        <div class="rows">
          ${vids.map((v) => html`
            <div class="row" data-cal-vid="${v.id}" role="button" tabindex="0">
              <span class="idx" style="width:52px;text-align:left;font-size:var(--t-micro);letter-spacing:.04em;text-transform:uppercase">${v.track}</span>
              <div class="body">
                <div class="t">${v.n} · ${v.t}</div>
                <div class="m"><span>${v.folder} · ${v.dur} · ${v.cov.toFixed(0)}% watched</span></div>
              </div>
              <div class="r" style="display:flex;align-items:center;gap:var(--s2)">
                <button class="btn btn-quiet btn-sm" type="button" data-cal-done="${v.id}">
                  ${v.st === 'done' ? 'Undo' : 'Complete'}
                </button>
                ${pill(v.st)}
              </div>
            </div>
          `)}
          ${tasks.map((t, i) => html`
            <div class="row" data-cal-task="${i}">
              <span class="idx" style="width:52px;text-align:left;font-size:var(--t-micro);letter-spacing:.04em;text-transform:uppercase">Task</span>
              <div class="body">
                <div class="t">${t.title}</div>
                <div class="m"><span>${t.meta} · ${t.dur}</span></div>
              </div>
              <div class="r" style="display:flex;align-items:center;gap:var(--s2)">
                <button class="btn btn-quiet btn-sm" type="button" data-cal-toggle="${i}">${t.done ? 'Undo' : 'Done'}</button>
                ${pill(t.done ? 'done' : 'scheduled')}
              </div>
            </div>
          `)}
        </div>
      `}
  `);
}

export function render(root) {
  const dateStr = selectedISO();
  const schedCount = monthScheduledCount(state.year, state.month);

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Calendar',
        'Videos assigned by date — play or complete them directly from the day.',
        html`${btn('Add task', { rank: 'primary', icon: 'plus', data: 'data-add-cal' })}`
      )}

      <div id="calLedger">${ledger(computeDayLedger(dateStr))}</div>

      <div class="monthbar">
        <h2 id="calMonthLabel">${monthLabel(state.year, state.month)}</h2>
        <div class="seg" role="group" aria-label="Month navigation">
          <button type="button" aria-label="Previous month" data-prev-month>${icon('chevleft', 12)}</button>
          <button type="button" data-today>Today</button>
          <button type="button" aria-label="Next month" data-next-month>${icon('chevron', 12)}</button>
        </div>
        <span id="calMonthMeta" style="margin-left:auto;font-size:var(--t-sm);color:var(--muted)">
          ${schedCount} videos scheduled this month
        </span>
      </div>

      <div class="cal">
        <div class="dow">
          ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => html`<span>${d}</span>`)}
        </div>
        <div class="grid" id="calGrid">${raw(gridHTML())}</div>
      </div>

      <div class="cal-legend">
        <span class="k"><i class="today"></i>Today</span>
        <span class="k"><i class="studied"></i>Completed / in progress</span>
        <span class="k"><i class="task"></i>Assigned / due</span>
      </div>

      <section style="margin-top:var(--s6)">
        ${sechead('Activity', 'Everything logged on the selected day')}
        <div id="dayBody">${raw(dayHTML())}</div>
      </section>
    </div>
  `);

  const grid = qs('#calGrid');
  const day = qs('#dayBody');
  const calLedger = qs('#calLedger');
  const mLabel = qs('#calMonthLabel');
  const mMeta = qs('#calMonthMeta');

  function paintDay() {
    if (mLabel) mLabel.textContent = monthLabel(state.year, state.month);
    if (mMeta) mMeta.textContent = `${monthScheduledCount(state.year, state.month)} videos scheduled this month`;
    grid.innerHTML = gridHTML();
    day.innerHTML = dayHTML();
    calLedger.innerHTML = String(ledger(computeDayLedger(selectedISO())));
  }

  on(root, 'click', '[data-day]', (e, d) => {
    state.sel = Number(d.dataset.day);
    paintDay();
  });

  on(root, 'click', '[data-prev-month]', () => {
    state.month -= 1;
    if (state.month < 0) { state.month = 11; state.year -= 1; }
    state.sel = 1;
    paintDay();
  });

  on(root, 'click', '[data-next-month]', () => {
    state.month += 1;
    if (state.month > 11) { state.month = 0; state.year += 1; }
    state.sel = 1;
    paintDay();
  });

  on(root, 'click', '[data-today]', () => {
    state.year = initY;
    state.month = initM - 1;
    state.sel = initD;
    paintDay();
    toast('Jumped to today', 'Calendar');
  });

  on(root, 'click', '[data-cal-done]', (e, b) => {
    e.stopPropagation();
    const vid = QUEUE.find((v) => String(v.id) === b.dataset.calDone);
    if (!vid) return;
    const isDone = vid.st === 'done';
    saveVideoProgress(vid, isDone ? 0 : (vid.durSec || 1), 0);
    toast(isDone ? `Reset <b>${vid.t}</b>` : `Completed <b>${vid.t}</b>`, 'Calendar');
    paintDay();
  });

  on(root, 'click', '[data-cal-vid]', (e, row) => {
    if (e.target.closest('[data-cal-done]')) return;
    const vid = QUEUE.find((v) => String(v.id) === row.dataset.calVid);
    if (!vid) return;
    openVideoPlayer(vid, { onProgress: paintDay });
  });

  on(root, 'click', '[data-cal-toggle]', (e, b) => {
    const tasks = getTasksForDate(selectedISO());
    const idx = Number(b.dataset.calToggle);
    if (!tasks[idx]) return;
    tasks[idx].done = !tasks[idx].done;
    saveTasks();
    paintDay();
  });

  on(root, 'click', '[data-add-cal]', () => {
    const ds = selectedISO();
    dialog({
      title: 'Add task',
      sub: `Scheduled for ${ds}`,
      body: String(html`
        <div class="formrow">
          <label for="calTitle">Task</label>
          <input id="calTitle" placeholder="Add task for ${ds}..." autofocus>
        </div>
      `),
      confirm: 'Save',
      onConfirm: (s) => {
        const title = qs('#calTitle', s).value.trim();
        if (!title) return;
        addTaskToDate(ds, { title, meta: 'Calendar', dur: '30 min', durMin: 30 });
        paintDay();
        toast(`Added <b>${title}</b>`, 'Calendar');
      },
    });
  });
}
