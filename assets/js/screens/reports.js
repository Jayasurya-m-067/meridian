/* ============================================================
   reports.js — a report builder that looks like a tool, not a form
   ============================================================ */

import { html, icon, pagehead, sechead, btn, on, qs } from '../ui.js';
import { toast } from '../chrome.js';
import { fmtHMS, getAllDailyLog, todayISO } from '../store.js';

function shiftDate(iso, days) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

let filterTo = todayISO();
let filterFrom = shiftDate(filterTo, -30);

function spark(date, daily) {
  const bars = Array.from({ length: 7 }, (_, index) => daily[shiftDate(date, index - 6)] || 0);
  const max = Math.max(...bars, 1);
  return html`
    <div class="spark" aria-hidden="true">
      ${bars.map((b) => html`<i style="height:${Math.max((b / max) * 14, 1)}px"></i>`)}
    </div>
  `;
}

export function render(root) {
  const daily = getAllDailyLog();
  const rows = Object.entries(daily)
    .filter(([date, sec]) => sec > 0 && date >= filterFrom && date <= filterTo)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, sec]) => ({
      date,
      time: fmtHMS(sec),
      hours: (sec / 3600).toFixed(2),
    }));
  const totalSec = rows.reduce((s, r) => s + (daily[r.date] || 0), 0);
  const r = {
    summary: {
      range: `${filterFrom} → ${filterTo}`,
      days: String(rows.length),
      total: fmtHMS(totalSec),
      hours: (totalSec / 3600).toFixed(2),
    },
    rows,
  };

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Reports',
        'Daily playback totals recorded in your private workspace.',
        html`${btn('Export PDF', { rank: 'ghost', icon: 'download', data: 'data-pdf' })}`
      )}

      <div class="report-builder">
        <div class="fld">
          <label>Report</label>
          <span class="badge">Daily playback</span>
        </div>
        <div class="fld">
          <label for="rfrom">From</label>
          <input id="rfrom" type="date" value="${filterFrom}">
        </div>
        <div class="fld">
          <label for="rto">To</label>
          <input id="rto" type="date" value="${filterTo}">
        </div>
        <div class="end">
          ${btn('Generate', { rank: 'primary', data: 'data-gen' })}
          ${btn('Today', { rank: 'ghost', sm: true, data: 'data-rep-today' })}
          ${btn('CSV', { rank: 'ghost', sm: true, icon: 'download', data: 'data-csv' })}
        </div>
      </div>

      <div class="report-summary">
        <div class="m">
          <div class="k">Range</div>
          <div class="v mono" style="font-size:15px">${r.summary.range}</div>
        </div>
        <div class="m">
          <div class="k">Active days</div>
          <div class="v">${r.summary.days}</div>
        </div>
        <div class="m">
          <div class="k">Total time</div>
          <div class="v mono">${r.summary.total}</div>
        </div>
        <div class="m">
          <div class="k">Hours</div>
          <div class="v">${r.summary.hours}<u> h</u></div>
        </div>
        <div class="m">
          <div class="k">Recorded days</div>
          <div class="v">${r.summary.days}</div>
        </div>
      </div>

      <section style="margin-top:var(--s5)">
        ${sechead('Daily study report', 'One row per day with recorded playback',
          html`<span style="font-family:var(--f-mono);font-size:var(--t-xs);color:var(--muted)">${r.rows.length} rows</span>`)}
        <div class="tblwrap">
          <table class="tbl">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col" class="num">Study time</th>
                <th scope="col" class="num">Hours</th>
                <th scope="col">7-day activity</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${r.rows.map((row) => html`
                <tr>
                  <td class="t num" style="font-size:var(--t-ui)">${row.date}</td>
                  <td class="num num">${row.time}</td>
                  <td class="num num">${row.hours}</td>
                  <td>${spark(row.date, daily)}</td>
                  <td style="text-align:right">
                    <span class="row-act">${icon('arrowright', 13)}</span>
                  </td>
                </tr>
              `)}
            </tbody>
          </table>
        </div>
        <p style="font-size:var(--t-xs);color:var(--faint);margin-top:var(--s3);line-height:1.6;max-width:70ch">
          Days without recorded playback are omitted. Each activity mark shows the seven-day playback pattern ending on that date.
        </p>
      </section>
    </div>
  `);

  on(root, 'click', '[data-gen]', () => {
    const from = qs('#rfrom', root).value || filterFrom;
    const to = qs('#rto', root).value || filterTo;
    if (from > to) {
      toast('Start date must be on or before end date', 'Reports');
      return;
    }
    filterFrom = from;
    filterTo = to;
    render(root);
    toast('Report regenerated for the selected range', 'Reports');
  });

  on(root, 'click', '[data-rep-today]', () => {
    const t = todayISO();
    filterFrom = t;
    filterTo = t;
    render(root);
    toast(`Filtered to <b>${t}</b>`, 'Reports');
  });

  on(root, 'click', '[data-csv]', () => {
    const csvLines = ['Date,StudyTime,Hours', ...r.rows.map((row) => `${row.date},${row.time},${row.hours}`)];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `study-report-${filterFrom}-to-${filterTo}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Downloaded CSV report', 'Reports');
  });

  on(root, 'click', '[data-pdf]', () => {
    window.print();
  });
}
