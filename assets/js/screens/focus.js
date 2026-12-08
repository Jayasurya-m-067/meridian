/* ============================================================
   focus.js — the ring is the page. Everything else is secondary.
   ============================================================ */

import { FOCUS } from '../data.js';
import { html, raw, icon, ledger, pagehead, sechead, btn, pill, on, qs, fmtClock, fmtHMS } from '../ui.js';
import { toast } from '../chrome.js';
import { getFocusSessions, recordFocusSession, getAllFocusLog, todayISO, getSettingsState, saveSettingsState } from '../store.js';

const R = 116;
const C = 2 * Math.PI * R;

/* Live state — a real drifting-free clock, not a fake display. */
const live = {
  state: FOCUS.state,       // 'idle' | 'running' | 'paused' | 'break'
  elapsed: FOCUS.elapsed,
  total: FOCUS.blockTotal,
  breakTotal: 5 * 60,
  breakElapsed: 0,
  breaksUsed: FOCUS.breaksUsed || 0,
  breakTarget: FOCUS.breakTarget || 3,
  distractions: 0,
  timer: null,
};

let visListenerAttached = false;

function ringHTML() {
  const isBreak = live.state === 'break';
  const denom = isBreak ? live.breakTotal : live.total;
  const num = isBreak ? live.breakElapsed : live.elapsed;
  const pct = Math.min(num / Math.max(denom, 1), 1);
  const off = C * (1 - pct);
  const idle = live.state === 'idle';
  return String(html`
    <div class="ring-wrap${idle ? ' idle' : ''}" id="ringWrap">
      <svg width="260" height="260" viewBox="0 0 260 260" role="img"
           aria-label="Focus block, ${Math.round(pct * 100)} percent elapsed">
        <circle class="track" cx="130" cy="130" r="${R}" fill="none" stroke-width="5"/>
        <circle class="prog" cx="130" cy="130" r="${R}" fill="none" stroke-width="5"
                stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
      </svg>
      <div class="ctr">
        <span class="phase" id="phase">${isBreak ? 'Break' : live.state === 'idle' ? 'Ready' : live.state === 'running' ? 'Focus' : 'Paused'}</span>
        <span class="tm" id="clock">${fmtClock(isBreak ? Math.max(live.breakTotal - live.breakElapsed, 0) : live.elapsed)}</span>
        <span class="blk" id="blk">${isBreak ? `of ${fmtClock(live.breakTotal)} break` : `of ${fmtClock(live.total)} block`}</span>
      </div>
    </div>
  `);
}

function getFocusLedger() {
  const sessions = getFocusSessions();
  const focusSec = Object.values(getAllFocusLog()).reduce((s, v) => s + v, 0);
  const todaySec = getAllFocusLog()[todayISO()] || 0;
  const doneBlocks = sessions.filter((s) => s.phase === 'focus' && s.st === 'completed').length;
  return [
    { k: 'Today completed', v: String(doneBlocks), d: 'focus blocks' },
    { k: 'Today focus', v: fmtHMS(todaySec), mono: true, d: 'accumulated' },
    { k: 'This week', v: String(sessions.length), d: `${live.breaksUsed} breaks` },
    { k: 'Week focus', v: fmtHMS(focusSec), mono: true, d: 'recorded' },
    { k: 'Break credits', v: String(live.breaksUsed), u: `/ ${live.breakTarget}`, d: 'used this block' },
  ];
}

export function render(root) {
  const blockMins = Math.round(live.total / 60);
  const breakMins = Math.round(live.breakTotal / 60);

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Focus center',
        'A drift-free timer that runs independently of playback.',
        html`${btn('Customise', { rank: 'ghost', icon: 'gear' })}`
      )}

      ${ledger(getFocusLedger())}

      <div class="focus-stage">
        ${raw(ringHTML())}

        <div class="focus-side">
          <div>
            <h2 id="headline">${live.state === 'paused' ? `Block paused at ${Math.floor(live.elapsed / 60)} minutes.` : 'Ready when you are.'}</h2>
            <p class="sub">
              ${live.state === 'paused'
                ? 'Resume to continue this block, or adjust block & break lengths below.'
                : 'Start a block and the timer holds across tab switches and app restarts.'}
            </p>
          </div>

          <div class="focus-actions">
            <button class="btn btn-primary" type="button" id="fStart" style="height:36px">
              ${icon(live.state === 'running' ? 'pause' : 'play', 15)}
              <span>${live.state === 'running' ? 'Pause' : live.state === 'paused' ? 'Resume' : 'Start block'}</span>
            </button>
            <button class="btn btn-ghost" type="button" id="fReset">Reset</button>
            <button class="btn btn-ghost" type="button" id="fBreak">Take a break</button>
          </div>

          <div class="preset">
            <span>Block length</span>
            <div class="swatches" role="group" aria-label="Preset length">
              <button class="sw" type="button" data-preset="25" aria-pressed="${String(blockMins === 25)}">25m</button>
              <button class="sw" type="button" data-preset="50" aria-pressed="${String(blockMins === 50)}">50m</button>
              <button class="sw" type="button" data-preset="120" aria-pressed="${String(blockMins === 120)}">2h</button>
              <button class="sw" type="button" data-preset="240" aria-pressed="${String(blockMins === 240)}">4h</button>
            </div>
            <div class="numfield" style="width:104px">
              <input type="number" id="fCustomBlock" min="1" max="720" value="${blockMins}" aria-label="Custom block length in minutes">
              <span>min</span>
            </div>
          </div>

          <div class="preset">
            <span>Break length</span>
            <div class="swatches" role="group" aria-label="Preset break length">
              <button class="sw" type="button" data-break-preset="5" aria-pressed="${String(breakMins === 5)}">5m</button>
              <button class="sw" type="button" data-break-preset="10" aria-pressed="${String(breakMins === 10)}">10m</button>
              <button class="sw" type="button" data-break-preset="15" aria-pressed="${String(breakMins === 15)}">15m</button>
              <button class="sw" type="button" data-break-preset="20" aria-pressed="${String(breakMins === 20)}">20m</button>
            </div>
            <div class="numfield" style="width:104px">
              <input type="number" id="fCustomBreak" min="1" max="120" value="${breakMins}" aria-label="Custom break length in minutes">
              <span>min</span>
            </div>
          </div>

          <div class="preset">
            <span>Focus guard</span>
            <button class="switch" type="button" role="switch" id="fGuardSwitch"
                    aria-checked="${String(!!getSettingsState().focusGuard)}" aria-label="Strict focus guard"></button>
            <div class="field" style="flex:1;min-width:160px;height:30px">
              <input type="text" id="fBlockedApps" value="${getSettingsState().blockedApps || ''}"
                     placeholder="Block .exe (e.g. chrome.exe, discord.exe, steam.exe)" aria-label="Blocked apps">
            </div>
          </div>
        </div>
      </div>

      <section>
        ${sechead('Session log', 'Completed and interrupted blocks',
          btn('Export', { rank: 'quiet', sm: true, icon: 'download' }))}
        <div class="tblwrap">
          <table class="tbl">
            <thead>
              <tr>
                <th scope="col">Started</th>
                <th scope="col">Phase</th>
                <th scope="col" class="num">Duration</th>
                <th scope="col">Roadmap</th>
                <th scope="col">Task</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              ${getFocusSessions().map((s) => html`
                <tr>
                  <td class="num" style="font-size:var(--t-xs)">
                    ${s.start.split(', ')[0]}<span class="muted"> · ${s.start.split(', ')[1] || ''}</span>
                  </td>
                  <td><span class="sess-phase ${s.phase}">${s.phase}</span></td>
                  <td class="num num">${s.dur}</td>
                  <td>${s.track === '—' ? '—' : s.track}</td>
                  <td>${s.task}</td>
                  <td>${pill(s.st)}</td>
                </tr>
              `)}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `);

  const clock = qs('#clock');
  const prog = qs('.prog');
  const phase = qs('#phase');
  const blk = qs('#blk');
  const headline = qs('#headline');
  const startBtn = qs('#fStart');
  const customBlockInp = qs('#fCustomBlock');
  const customBreakInp = qs('#fCustomBreak');

  function paint() {
    const isBreak = live.state === 'break';
    const denom = isBreak ? live.breakTotal : live.total;
    const num = isBreak ? live.breakElapsed : live.elapsed;
    const pct = Math.min(num / Math.max(denom, 1), 1);

    clock.textContent = isBreak
      ? fmtClock(Math.max(live.breakTotal - live.breakElapsed, 0))
      : fmtClock(live.elapsed);
    prog.setAttribute('stroke-dashoffset', (C * (1 - pct)).toFixed(1));
    qs('#ringWrap').classList.toggle('idle', live.state === 'idle');

    const remain = Math.max(live.total - live.elapsed, 0);
    blk.textContent = isBreak
      ? `break · ${live.breaksUsed} / ${live.breakTarget} used`
      : live.state === 'idle'
        ? `of ${fmtClock(live.total)} block`
        : `${fmtClock(remain)} left · ${live.breaksUsed} / ${live.breakTarget} breaks`;

    phase.textContent = isBreak ? 'Break' : live.state === 'running' ? 'Focus' : live.state === 'paused' ? 'Paused' : 'Ready';
    startBtn.querySelector('span').textContent =
      live.state === 'running' ? 'Pause' : (live.state === 'paused' || isBreak) ? 'Resume' : 'Start block';
    startBtn.querySelector('svg').outerHTML = String(icon(live.state === 'running' ? 'pause' : 'play', 15));
    headline.textContent = isBreak
      ? `On a ${Math.round(live.breakTotal / 60)}-minute break.`
      : live.state === 'running'
        ? 'Block in progress. Nothing else needs your attention.'
        : live.state === 'paused'
          ? `Block paused at ${Math.floor(live.elapsed / 60)} minutes.`
          : 'Ready when you are.';
  }

  function runFocusGuard() {
    if (!getSettingsState().focusGuard) return;
    const apps = (getSettingsState().blockedApps || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!apps.length) return;
    fetch('/api/focus-guard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apps }),
    }).then((r) => r.json()).then((d) => {
      if (d.closed && d.closed.length) toast(`Focus guard closed: <b>${d.closed.join(', ')}</b>`, 'Focus');
    }).catch(() => {});
  }

  function tick() {
    if (live.state === 'break') {
      live.breakElapsed += 1;
      paint();
      if (live.breakElapsed >= live.breakTotal) {
        clearInterval(live.timer);
        live.breakElapsed = 0;
        live.state = 'paused';
        paint();
        toast('Break finished — ready to resume', 'Break');
      }
      return;
    }
    if (live.state !== 'running') return;
    live.elapsed += 1;
    if (live.elapsed % 5 === 0) runFocusGuard();
    paint();
    if (live.elapsed >= live.total) {
      clearInterval(live.timer);
      const sec = live.total;
      const now = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) + ', ' +
        new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
      recordFocusSession({
        start: now,
        end: now,
        phase: 'focus',
        dur: fmtHMS(sec),
        st: 'completed',
        track: 'Study',
        task: 'Focus block',
      }, sec);
      live.elapsed = 0;
      live.state = 'idle';
      toast(`Block complete — <b>${fmtClock(sec)}</b> banked`, 'Focus');
      render(root);
    }
  }

  function setBlockMinutes(mins, silent = false) {
    const clamped = Math.max(1, Math.min(720, Math.round(mins || 25)));
    live.total = clamped * 60;
    live.elapsed = Math.min(live.elapsed, live.total);
    if (customBlockInp) customBlockInp.value = String(clamped);
    root.querySelectorAll('[data-preset]').forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.preset) === clamped)));
    paint();
    if (!silent) toast(`Block length set to <b>${clamped} min</b>`, 'Focus');
  }

  function setBreakMinutes(mins, silent = false) {
    const clamped = Math.max(1, Math.min(120, Math.round(mins || 5)));
    live.breakTotal = clamped * 60;
    live.breakElapsed = 0;
    if (customBreakInp) customBreakInp.value = String(clamped);
    root.querySelectorAll('[data-break-preset]').forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.breakPreset) === clamped)));
    paint();
    if (!silent) toast(`Break length set to <b>${clamped} min</b>`, 'Break');
  }

  on(root, 'click', '#fStart', () => {
    if (live.state === 'running') {
      live.state = 'paused';
      clearInterval(live.timer);
      toast('Timer paused', 'Focus');
    } else {
      live.state = 'running';
      clearInterval(live.timer);
      live.timer = setInterval(tick, 1000);
      runFocusGuard();
      toast(live.elapsed > 0 ? 'Resumed' : 'Focus block started', 'Focus');
    }
    paint();
  });

  on(root, 'click', '#fReset', () => {
    clearInterval(live.timer);
    if (live.elapsed >= 10) {
      const sec = live.elapsed;
      const now = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) + ', ' +
        new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
      recordFocusSession({
        start: now,
        end: now,
        phase: 'focus',
        dur: fmtHMS(sec),
        st: 'interrupted',
        track: 'Study',
        task: 'Focus block',
      }, sec);
    }
    live.elapsed = 0;
    live.breakElapsed = 0;
    live.state = 'idle';
    toast('Timer reset to 0:00', 'Focus');
    render(root);
  });

  on(root, 'click', '#fBreak', () => {
    clearInterval(live.timer);
    live.breaksUsed += 1;
    live.breakElapsed = 0;
    live.state = 'break';
    live.timer = setInterval(tick, 1000);
    paint();
    toast(`Break started — <b>${Math.round(live.breakTotal / 60)}:00</b>`, 'Break');
  });

  on(root, 'click', '[data-preset]', (e, t) => {
    setBlockMinutes(Number(t.dataset.preset));
  });

  on(root, 'click', '[data-break-preset]', (e, t) => {
    setBreakMinutes(Number(t.dataset.breakPreset));
  });

  if (customBlockInp) {
    customBlockInp.addEventListener('change', () => {
      setBlockMinutes(Number(customBlockInp.value));
    });
  }

  if (customBreakInp) {
    customBreakInp.addEventListener('change', () => {
      setBreakMinutes(Number(customBreakInp.value));
    });
  }

  on(root, 'click', '#fGuardSwitch', (e, b) => {
    const s = getSettingsState();
    s.focusGuard = !s.focusGuard;
    b.setAttribute('aria-checked', String(!!s.focusGuard));
    saveSettingsState();
    toast(`Focus guard <b>${s.focusGuard ? 'on' : 'off'}</b>`, 'Focus');
  });

  const blockedInp = qs('#fBlockedApps');
  if (blockedInp) {
    blockedInp.addEventListener('change', () => {
      const s = getSettingsState();
      s.blockedApps = blockedInp.value.trim();
      saveSettingsState();
      toast('Blocked apps list saved', 'Focus');
    });
  }

  if (!visListenerAttached) {
    visListenerAttached = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && live.state === 'running' && getSettingsState().focusGuard) {
        live.distractions += 1;
      } else if (!document.hidden && live.state === 'running' && getSettingsState().focusGuard && live.distractions > 0) {
        toast(`Tab switch detected (${live.distractions} during this block)`, 'Focus guard');
      }
    });
  }

  paint();
  if (live.state === 'running' || live.state === 'break') {
    clearInterval(live.timer);
    live.timer = setInterval(tick, 1000);
  }
}
