/* ============================================================
   overview.js — live syllabus progress, starting clean from tomorrow
   ============================================================ */

import { QUEUE, ROADMAPS } from '../data.js';
import { html, icon, ledger, pagehead, sechead, btn, on, fmtPct } from '../ui.js';
import {
  todayISO,
  fmtHMS,
  getDailyWatchedSec,
  getAllDailyLog,
  getWeeklyTrend,
  openVideoPlayer,
} from '../store.js';

/* Small inline chart used only here — 6 points, sparkline height */
function trendMini(points) {
  const max = Math.max(...points.map((p) => Math.max(p.study, p.focus)), 0.5);
  return html`
    <div class="chart" style="padding-top:8px">
      <div class="plot" style="height:88px">
        <div class="gridlines">
          <i style="top:0"></i><i style="top:50%"></i>
        </div>
        ${points.map((p) => html`
          <div class="barcol" title="${p.label} · study ${p.study.toFixed(2)}h · focus ${p.focus.toFixed(2)}h">
            <div class="b study" style="height:${(p.study / max) * 100}%"></div>
            <div class="b focus" style="height:${(p.focus / max) * 100}%"></div>
          </div>
        `)}
      </div>
      <div class="xaxis">
        ${points.map((p) => html`<span>${p.label}</span>`)}
      </div>
    </div>
  `;
}

export function render(root) {
  const totalVids = QUEUE.length;
  const doneVids = QUEUE.filter((v) => v.st === 'done').length;
  const totalSec = QUEUE.reduce((s, v) => s + (v.durSec || 0), 0);
  const watchSec = QUEUE.reduce((s, v) => s + (v.watchSec || 0), 0);
  const todaySec = getDailyWatchedSec(todayISO());
  const activeDays = Object.values(getAllDailyLog()).filter((s) => s > 0).length;
  const syllabusPct = totalVids ? ((doneVids / totalVids) * 100).toFixed(1) : '0.0';

  const ovLedger = [
    { k: 'Videos completed', v: String(doneVids), u: `/ ${totalVids}`, d: `${syllabusPct}% of syllabus` },
    { k: 'Valid watched', v: (watchSec / 3600).toFixed(2), u: 'h', d: `of ${(totalSec / 3600).toFixed(2)} h indexed` },
    { k: 'Studied today', v: fmtHMS(todaySec), mono: true, d: todayISO() },
    { k: 'In progress', v: String(QUEUE.filter((v) => v.st === 'progress').length), d: 'active lessons' },
    { k: 'Study days', v: String(activeDays), u: 'days', d: activeDays ? 'recorded' : 'starts tomorrow' },
  ];

  const inProg = QUEUE.filter((v) => v.st === 'progress')
    .sort((a, b) => (b.lastWatched || 0) - (a.lastWatched || 0));
  const contVid = inProg[0] || QUEUE[0];
  const remSec = Math.max(0, (contVid?.durSec || 0) - (contVid?.watchSec || 0));
  const remH = Math.floor(remSec / 3600);
  const remM = Math.floor((remSec % 3600) / 60);

  const curriculum = ROADMAPS.map((rm) => {
    const vids = QUEUE.filter((v) => v.track.toLowerCase() === rm.id);
    const tSec = vids.reduce((s, v) => s + (v.durSec || 0), 0);
    const wSec = vids.reduce((s, v) => s + (v.watchSec || 0), 0);
    return {
      name: rm.name.replace(' Roadmap', ''),
      code: rm.code,
      done: vids.filter((v) => v.st === 'done').length,
      total: vids.length,
      pct: tSec > 0 ? Number(((wSec / tSec) * 100).toFixed(1)) : 0,
      ah: (wSec / 3600).toFixed(2),
      th: (tSec / 3600).toFixed(2),
    };
  });

  const recent = (inProg.length ? inProg : QUEUE.slice(0, 4)).slice(0, 4);
  const trend = getWeeklyTrend();

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Overview',
        'Where the syllabus stands, and the one lesson to open next.',
        html`
          ${btn('Study queue', { rank: 'ghost', icon: 'list', data: 'data-go="queue"' })}
          ${btn('Start focus', { rank: 'primary', icon: 'play', data: 'data-go="focus"' })}
        `
      )}

      ${ledger(ovLedger, { hero: true })}

      <div class="stack">
        ${sechead('Continue learning', 'Picks up from the exact timestamp')}
        ${contVid ? html`
          <a class="s-continue" href="#/overview" data-continue="${contVid.id}">
            <div class="play" aria-hidden="true">${icon('play', 19)}</div>
            <div class="info">
              <span class="ep">${contVid.n} · Lesson</span>
              <h3>${contVid.t}</h3>
              <div class="mt">
                <span>${contVid.roadmap || contVid.track}</span><span class="dot"></span>
                <span>${contVid.folder}</span><span class="dot"></span>
                <span><b class="num">${contVid.watch}</b> watched</span>
              </div>
              <div class="bar accent" role="progressbar" aria-valuenow="${contVid.cov}" aria-valuemin="0" aria-valuemax="100"
                   aria-label="Lesson coverage">
                <i style="width:${contVid.cov}%"></i>
              </div>
            </div>
            <div class="go">
              <div class="remain">
                <b>${remH}h ${remM}m</b>
                <span>remaining of ${contVid.dur}</span>
              </div>
              ${icon('arrowright', 15)}
            </div>
          </a>
        ` : ''}

        <div class="split" style="margin-top:var(--s6)">
          <section>
            ${sechead('Curriculum', 'Two tracks, side by side')}
            <div class="curr">
              ${curriculum.map((t) => html`
                <div class="track">
                  <div class="top">
                    <span class="tag">${t.code}</span>
                    <span class="nm">${t.name}</span>
                    <span class="fig">
                      ${t.done}<u> / ${t.total}</u> · ${fmtPct(t.pct)}
                    </span>
                  </div>
                  <div class="bar" role="progressbar" aria-valuenow="${t.pct}" aria-valuemin="0"
                       aria-valuemax="100" aria-label="${t.name} completion">
                    <i style="width:${t.pct}%"></i>
                  </div>
                  <div class="foot">${t.ah} h watched of ${t.th} h indexed</div>
                </div>
              `)}
            </div>
          </section>

          <section>
            ${sechead('Last 6 weeks', 'Study vs. focus, kept separate')}
            ${trendMini(trend)}
            <div class="chart-legend" style="padding-top:2px">
              <span class="k"><i class="study"></i>Study hours</span>
              <span class="k"><i class="focus"></i>Focus hours</span>
            </div>
          </section>
        </div>

        <section style="margin-top:var(--s6)">
          ${sechead('Up next in queue', 'Open directly from the syllabus',
            btn(`View all ${totalVids}`, { rank: 'ghost', sm: true, data: 'data-go="queue"' }))}
          <div class="rows">
            ${recent.map((r) => html`
              <div class="row" role="button" tabindex="0" data-play="${r.id}">
                <span class="idx">${r.cov > 0 ? html`${r.cov.toFixed(0)}%` : '—'}</span>
                <div class="body">
                  <div class="t">${r.t}</div>
                  <div class="m"><span>${r.n} · ${r.track} · ${r.folder}</span><span class="dot"></span><span class="num">${r.dur}</span></div>
                </div>
                <div class="r">
                  <span class="bar-row bar${r.st === 'progress' ? ' accent' : ''}"><i style="width:${Math.max(r.cov, 0.6)}%"></i></span>
                  <span style="font-family:var(--f-mono);font-size:var(--t-xs);color:var(--muted);width:64px;text-align:right">${r.watch}</span>
                  <span class="row-act">${icon('play', 13)}</span>
                </div>
              </div>
            `)}
          </div>
        </section>
      </div>
    </div>
  `);

  on(root, 'click', '[data-go]', (e, t) => { location.hash = `#/${t.dataset.go}`; });
  on(root, 'click', '[data-continue]', (e, t) => {
    e.preventDefault();
    const vid = QUEUE.find((v) => String(v.id) === t.dataset.continue);
    if (vid) openVideoPlayer(vid, { onProgress: () => render(root) });
  });
  on(root, 'click', '[data-play]', (e, t) => {
    const vid = QUEUE.find((v) => String(v.id) === t.dataset.play);
    if (vid) openVideoPlayer(vid, { onProgress: () => render(root) });
  });
}
