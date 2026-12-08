/* ============================================================
   calendar.js — month grid + the day it opens onto
   ============================================================ */

import { CALENDAR } from '../data.js';
import { html, raw, icon, ledger, pagehead, sechead, btn, pill, on, qs, qsa } from '../ui.js';
import { toast } from '../chrome.js';

const state = { sel: CALENDAR.selected };

function gridHTML() {
  const c = CALENDAR;
  const cells = [];
  // Leading days from previous month
  for (let i = 0; i < c.firstDow; i++) {
    const n = c.prevTail + i;
    cells.push({ n, dim: true });
  }
  for (let d = 1; d <= c.days; d++) cells.push({ n: d, dim: false });
  // Trailing to complete the last week
  while (cells.length % 7 !== 0) cells.push({ n: cells.length - c.days - c.firstDow + 1, dim: true });

  return cells.map((cell) => {
    const ev = c.events[cell.n] || [];
    const isToday = !cell.dim && cell.n === c.today;
    const isSel = !cell.dim && cell.n === state.sel;
    return html`
      <div class="dy${cell.dim ? ' dim' : ''}${isToday ? ' today' : ''}${isSel ? ' sel' : ''}"
           ${cell.dim ? '' : raw(`data-day="${cell.n}" role="button" tabindex="0"`)}
           aria-label="${cell.dim ? '' : `December ${cell.n}`}">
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
  const c = CALENDAR;
  return String(html`
    <div class="day-head">
      <h3>8 December</h3>
      <span class="wk">Tuesday · week 50</span>
      <span style="margin-left:auto">${btn('Add task', { rank: 'ghost', sm: true, icon: 'plus' })}</span>
    </div>
    <div class="rows">
      ${c.dayItems.map((it) => html`
        <div class="row" role="button" tabindex="0">
          <span class="idx" style="width:52px;text-align:left;font-size:var(--t-micro);letter-spacing:.04em;text-transform:uppercase">${it.cat}</span>
          <div class="body">
            <div class="t">${it.t}</div>
            <div class="m"><span>${it.d}</span></div>
          </div>
          <div class="r">${pill(it.st)}</div>
        </div>
      `)}
    </div>
  `);
}

export function render(root) {
  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Calendar',
        'A month of study, with today held in place.',
        html`${btn('Add task', { rank: 'primary', icon: 'plus' })}`
      )}

      ${ledger(CALENDAR.dayLedger)}

      <div class="monthbar">
        <h2>${CALENDAR.month}</h2>
        <div class="seg" role="group" aria-label="Month navigation">
          <button type="button" aria-label="Previous month">${icon('chevleft', 12)}</button>
          <button type="button" data-today>Today</button>
          <button type="button" aria-label="Next month">${icon('chevron', 12)}</button>
        </div>
        <span style="margin-left:auto;font-size:var(--t-sm);color:var(--muted)">
          46 videos scheduled this month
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
        <span class="k"><i class="studied"></i>Studied</span>
        <span class="k"><i class="task"></i>Tasks &amp; deadlines</span>
        <span class="k"><i class="rev"></i>Revisions</span>
      </div>

      <section style="margin-top:var(--s6)">
        ${sechead('Activity', 'Everything logged on the selected day')}
        <div id="dayBody">${raw(dayHTML())}</div>
      </section>
    </div>
  `);

  const grid = qs('#calGrid');
  const day = qs('#dayBody');

  on(root, 'click', '[data-day]', (e, d) => {
    state.sel = Number(d.dataset.day);
    grid.innerHTML = gridHTML();
    day.innerHTML = dayHTML();
  });

  on(root, 'click', '[data-today]', () => {
    state.sel = CALENDAR.today;
    grid.innerHTML = gridHTML();
    day.innerHTML = dayHTML();
    toast('Jumped to today', 'Calendar');
  });
}
