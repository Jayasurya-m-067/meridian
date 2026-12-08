/* ============================================================
   roadmaps.js — the tree, without the toolbar soup
   ============================================================ */

import { ROADMAPS } from '../data.js';
import { html, raw, icon, ledger, pagehead, sechead, btn, on, qs, qsa, fmtPct } from '../ui.js';
import { toast, dialog } from '../chrome.js';

const state = { track: 'ml', open: { ml: 0, da: 0 }, sel: null };

function treeHTML(rm) {
  return String(html`
    <div class="tree">
      ${rm.phases.map((ph, pi) => html`
        <div class="tree-node" data-phase="${pi}" data-open="${String(!!ph.open)}"
             role="button" tabindex="0" aria-expanded="${String(!!ph.open)}">
          <span class="tw">${icon('chevron', 11)}</span>
          <div class="lbl">
            <b>${ph.name}</b>
            <span>${ph.topics.length} topics · phase</span>
          </div>
          <div class="meta">
            <span class="bar-row bar"><i style="width:${ph.pct}%"></i></span>
            <span class="pctv">${ph.pct}%</span>
          </div>
        </div>
        <div class="tree-children${ph.open ? ' open' : ''}" data-children="${pi}">
          ${ph.topics.map((t, ti) => html`
            <div class="tree-child" data-topic="${pi}-${ti}" role="button" tabindex="0">
              <div class="indent">
                <div class="t">${String(ti + 1).padStart(2, '0')} · ${t}</div>
                <div class="s">topic · 0% · not started</div>
              </div>
              <span class="pctv num" style="font-size:var(--t-xs);color:var(--muted)">0%</span>
              <span class="row-act" style="opacity:0">${icon('play', 12)}</span>
            </div>
          `)}
        </div>
      `)}
    </div>
  `);
}

export function render(root) {
  const rm = ROADMAPS.find((r) => r.id === state.track) || ROADMAPS[0];

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Roadmaps',
        'Curriculum structure, phase by phase, with real coverage.',
        html`
          ${btn('Sync videos', { rank: 'ghost', icon: 'refresh' })}
          ${btn('New roadmap', { rank: 'primary', icon: 'plus' })}
        `
      )}

      ${ledger([
        { k: 'Completed', v: String(rm.done), u: `/ ${rm.total}`, d: 'lessons' },
        { k: 'Coverage', v: fmtPct(rm.pct), d: 'of the track' },
        { k: 'Phases', v: String(rm.phases.length), d: 'structural groups' },
        { k: 'Topics', v: String(rm.phases.reduce((n, p) => n + p.topics.length, 0)), d: 'indexed lessons' },
        { k: 'Next up', v: '01', u: 'lesson', d: 'Core fundamentals' },
      ])}

      <div class="rm-tabs" role="group" aria-label="Roadmap">
        ${ROADMAPS.map((r) => html`
          <button class="rm-tab" type="button" data-rm="${r.id}"
                  aria-pressed="${String(r.id === state.track)}">
            <span class="sq ${r.code.toLowerCase()}">${r.code}</span>
            <span>${r.name.replace(' Roadmap', '')}</span>
            <span class="pct">${fmtPct(r.pct)}</span>
          </button>
        `)}
      </div>

      <div class="nodebar">
        <span class="what">Selected: <b>${rm.phases[0].name}</b></span>
        ${btn('Add phase', { rank: 'ghost', sm: true, icon: 'plus' })}
        ${btn('Add topic', { rank: 'ghost', sm: true, icon: 'plus' })}
        ${btn('Rename', { rank: 'quiet', sm: true, icon: 'edit' })}
        <span style="margin-left:auto;display:flex;gap:var(--s2)">
          ${btn('Move up', { rank: 'quiet', sm: true, icon: 'arrowup' })}
          ${btn('Move down', { rank: 'quiet', sm: true, icon: 'arrowdown' })}
          ${btn('Delete', { rank: 'quiet', sm: true, icon: 'trash' })}
        </span>
      </div>

      <div id="treeBody">${raw(treeHTML(rm))}</div>
    </div>
  `);

  const body = qs('#treeBody');

  on(root, 'click', '[data-rm]', (e, b) => {
    state.track = b.dataset.rm;
    qsa('[data-rm]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const next = ROADMAPS.find((r) => r.id === state.track);
    body.innerHTML = treeHTML(next);
    toast(`Switched to <b>${next.name}</b>`, 'Roadmap');
  });

  on(root, 'click', '.tree-node', (e, n) => {
    const pi = Number(n.dataset.phase);
    const kids = qs(`[data-children="${pi}"]`, body);
    const open = n.dataset.open === 'true';
    n.dataset.open = String(!open);
    n.setAttribute('aria-expanded', String(!open));
    kids.classList.toggle('open', !open);
  });

  on(root, 'click', '.tree-child', (e, c) => {
    qsa('.tree-child, .tree-node', body).forEach((x) => x.classList.remove('sel'));
    c.classList.add('sel');
    const [pi, ti] = c.dataset.topic.split('-').map(Number);
    const rmNow = ROADMAPS.find((r) => r.id === state.track);
    const title = rmNow.phases[pi].topics[ti];
    dialog({
      title,
      sub: `${rmNow.name} · ${rmNow.phases[pi].name}`,
      body: String(html`
        <div class="formrow">
          <label>Coverage</label>
          <div class="q-cov" style="width:100%">
            <span class="bar" style="flex:1"><i style="width:0.8%"></i></span>
            <span class="v" style="width:44px">0.0%</span>
          </div>
        </div>
        <div class="formrow">
          <label>Position</label>
          <div style="font-size:var(--t-body);color:var(--ink-2)">
            Topic ${ti + 1} of ${rmNow.phases[pi].topics.length} in this phase
          </div>
        </div>
      `),
      confirm: 'Open lesson',
      onConfirm: () => toast(`Opening <b>${title}</b>`, 'Playback'),
    });
  });
}
