/* ============================================================
   ask.js — ask-my-notes with citations.

   The only AI surface in the app. No general chat: every answer is
   grounded in the vault, and every claim carries a receipt that
   opens the exact lesson at the exact second.

   When the server has no key, or retrieval finds nothing, the screen
   says so plainly instead of guessing.
   ============================================================ */

import { html, raw, icon, pagehead, btn, empty, on, qs, qsa } from '../../ui.js';
import { toast } from '../../chrome.js';
import { renderMarkdown } from '../vault/markdown.js';
import { listNotes, saveNote, detectMode } from '../vault/vault-client.js';
import { getAccessToken } from '../../auth.js';
import { getSettingsState } from '../../store.js';

const state = {
  q: '',
  busy: false,
  result: null,
  error: null,
  status: null,
  mode: 'ask',        // ask | cards | guide
  lessons: [],
  notes: [],
  picked: new Set(),
  cards: null,
  guide: null,
};

const SUGGESTIONS = [
  'What is the difference between a CTE and a subquery?',
  'How does XLOOKUP differ from VLOOKUP?',
  'What did I learn about window function frames?',
  'Where did I note the pivot table settings that matter?',
];

/* ---------------- citation chip ---------------- */

function citeChip(c, i) {
  const label = c.kind === 'lesson' ? `${c.lesson} · ${c.start}` : c.lesson;
  return html`
    <button type="button" class="cite" data-cite="${c.path}" data-sec="${c.start_sec}"
            title="${c.text.slice(0, 220)}">
      <span class="n">${i + 1}</span>
      <span class="l">${label}</span>
    </button>
  `;
}

/* ---------------- answer ---------------- */

function answerHTML() {
  if (state.error) {
    return String(html`
      <div class="ask-note neg">
        <b>${state.error}</b>
        ${state.errorHint ? html`<p>${state.errorHint}</p>` : ''}
      </div>
    `);
  }
  const r = state.result;
  if (!r) return '';

  if (!r.found) {
    return String(html`
      <div class="ask-note">
        <div class="an-h">${icon('search', 14)}<b>Not in your material</b></div>
        <p>${r.reason || 'No passage in your lessons or notes answers that.'}</p>
        ${r.sources && r.sources.length ? html`
          <div class="an-sub">Closest passages, for reference only — not used as an answer:</div>
          <div class="cite-row">
            ${r.sources.slice(0, 4).map((c, i) => citeChip(c, i))}
          </div>
        ` : ''}
      </div>
    `);
  }

  return String(html`
    <div class="ask-answer">
      <div class="aa-body">${raw(renderMarkdown(r.answer))}</div>
      <div class="aa-cites">
        <div class="ac-h">Sources <span>${r.citations.length}</span></div>
        <div class="cite-row">${r.citations.map((c, i) => citeChip(c, i))}</div>
      </div>
      ${r.dropped && r.dropped.length ? html`
        <p class="aa-drop">${r.dropped.length} citation${r.dropped.length > 1 ? 's' : ''} removed — the model referenced a source that does not exist.</p>
      ` : ''}
    </div>
  `);
}

/* ---------------- flashcards ---------------- */

function cardsHTML() {
  if (!state.cards) return '';
  if (!state.cards.ok) {
    return String(html`<div class="ask-note neg"><b>${state.cards.error}</b>
      ${state.cards.hint ? html`<p>${state.cards.hint}</p>` : ''}</div>`);
  }
  return String(html`
    <div class="fc-head">
      <div>
        <b>${state.cards.cards.length} cards</b>
        <span class="muted">from ${state.cards.lesson}</span>
      </div>
      <button class="btn btn-primary btn-sm" type="button" data-save-cards>
        ${icon('cards', 12)}<span>Add to Revision</span>
      </button>
    </div>
    <div class="fc-list">
      ${state.cards.cards.map((c, i) => html`
        <div class="fc">
          <div class="fc-q"><span class="fc-n">${i + 1}</span>${c.q}</div>
          <div class="fc-a">${c.a}</div>
          <div class="fc-m">
            ${c.ts_valid
              ? html`<button type="button" class="md-ts" data-cite="${c.path}" data-sec="${c.ts_sec}">@${c.ts}</button>`
              : html`<span class="fc-bad">no timestamp</span>`}
          </div>
        </div>
      `)}
    </div>
  `);
}

/* ---------------- guide ---------------- */

function guideHTML() {
  if (!state.guide) return '';
  if (!state.guide.ok) {
    return String(html`<div class="ask-note neg"><b>${state.guide.error}</b></div>`);
  }
  return String(html`
    <div class="guide-head">
      <div><b>${state.guide.title}</b>
        <span class="muted">${state.guide.citations.length} citations · ${state.guide.sources.length} lessons</span></div>
      <button class="btn btn-ghost btn-sm" type="button" data-save-guide>
        ${icon('note', 12)}<span>Save as note</span>
      </button>
    </div>
    <div class="prose guide-body">${raw(renderMarkdown(state.guide.markdown))}</div>
    <div class="aa-cites">
      <div class="ac-h">Sources <span>${state.guide.citations.length}</span></div>
      <div class="cite-row">${state.guide.citations.map((c, i) => citeChip(c, i))}</div>
    </div>
  `);
}

/* ---------------- screen ---------------- */

export async function render(root) {
  await detectMode();
  state.q = '';
  state.busy = false;
  state.result = null;
  state.error = null;
  state.cards = null;
  state.guide = null;
  state.picked.clear();
  [state.lessons, state.notes] = await Promise.all([
    listNotes('lessons'),
    listNotes('notes'),
  ]);

  async function askRequest(url, payload = null) {
    const token = await getAccessToken();
    if (!token) throw new Error('Your session expired. Sign in again.');
    const response = await fetch(url, {
      method: payload ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(payload ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    let data;
    try {
      data = await response.json();
    } catch (err) {
      throw new Error('Ask is not available on this host. Its authenticated Python service is not running.');
    }
    if (!response.ok) throw new Error(data.error || `Ask request failed (${response.status}).`);
    return data;
  }

  const status = {
    configured: false,
    ai_configured: false,
    chunks: 0,
    lessons: state.lessons.length,
    reason: 'Ask service is unavailable on this host.',
  };
  try {
    Object.assign(status, await askRequest('/api/ask/status'));
  } catch (err) {
    status.reason = err.message || status.reason;
  }
  state.status = status;

  const hasTranscripts = state.lessons.some((l) => /^@\d{1,2}:\d{2}/m.test(l.body || ''));
  const hasNotes = state.notes.length > 0;
  const aiMode = getSettingsState().askAiMode === 'ai' ? 'ai' : 'local';

  root.innerHTML = String(html`
    <div class="page">
      ${pagehead(
        'Ask',
        'Answers drawn only from your lessons and notes. Every claim carries a lesson and a timestamp.',
        html`
          <div class="seg" role="group" aria-label="Mode">
            <button type="button" data-mode="ask" aria-pressed="${String(state.mode === 'ask')}">Ask</button>
            <button type="button" data-mode="cards" aria-pressed="${String(state.mode === 'cards')}">Flashcards</button>
            <button type="button" data-mode="guide" aria-pressed="${String(state.mode === 'guide')}">Study guide</button>
          </div>
        `
      )}

      ${!status.configured ? html`
        <div class="ask-note warn">
          <div class="an-h">${icon('gear', 14)}<b>Private Ask is unavailable</b></div>
          <p>${status.reason}</p>
        </div>
      ` : ''}

      ${status.configured && aiMode === 'ai' && !status.ai_configured ? html`
        <div class="ask-note warn">
          <div class="an-h">${icon('gear', 14)}<b>AI provider is not configured</b></div>
          <p>Ask can return a local extractive answer, but model-generated answers, flashcards and study guides require the server-side <code>MERIDIAN_LLM_KEY</code>.</p>
        </div>
      ` : ''}
      ${status.configured && aiMode === 'local' ? html`
        <div class="ask-note">
          <p>Local-only mode is active. Ask will not call an AI provider or incur model usage charges.</p>
        </div>
      ` : ''}
      ${status.configured && aiMode === 'ai' && status.ai_configured ? html`
        <div class="ask-note">
          <p>For model-generated responses, retrieved excerpts from your private notes are sent to the server's configured AI provider.</p>
        </div>
      ` : ''}
      ${status.note_limit_reached ? html`
        <div class="ask-note warn">
          <p>Ask reached its 500-note limit and may not include older Vault items.</p>
        </div>
      ` : ''}

      ${!hasTranscripts && !hasNotes ? html`
        <div class="ask-note">
          <div class="an-h">${icon('video', 14)}<b>No lessons or notes to search</b></div>
          <p>Add private notes or timestamped lesson transcripts to your Vault first.</p>
        </div>
      ` : ''}
      ${!hasTranscripts && hasNotes ? html`
        <div class="ask-note">
          <div class="an-h">${icon('note', 14)}<b>Searching your notes</b></div>
          <p>Lesson timestamp citations become available when your Vault includes timestamped transcripts.</p>
        </div>
      ` : ''}

      <div id="askStage"></div>
    </div>
  `);

  const stage = qs('#askStage');

  function paint() {
    if (state.mode === 'ask') {
      stage.innerHTML = String(html`
        <form class="ask-form" id="askForm">
          <div class="field grow">
            ${icon('search', 14)}
            <input type="search" id="askInput" value="${state.q}"
                   placeholder="Ask about anything in your lessons or notes…"
                   aria-label="Your question" autocomplete="off">
          </div>
          <button class="btn btn-primary" type="submit" ${state.busy ? raw('disabled') : ''}>
            ${state.busy ? 'Searching…' : 'Ask'}
          </button>
        </form>

        ${!state.result && !state.busy ? html`
          <div class="ask-suggest">
            <div class="as-h">Try</div>
            ${SUGGESTIONS.map((s) => html`
              <button type="button" class="as-q" data-suggest="${s}">${s}</button>
            `)}
          </div>
        ` : ''}

        ${state.busy ? html`
          <div class="ask-busy">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            <em>Retrieving passages, then checking every citation…</em>
          </div>
        ` : ''}

        ${answerHTML()}
      `);
    }

    if (state.mode === 'cards') {
      stage.innerHTML = String(html`
        <div class="pick-head">
          <div>
            <b>Generate flashcards from a lesson</b>
            <p class="muted">Cards are written from the transcript and every timestamp is checked against it.</p>
          </div>
        </div>
        ${state.lessons.length ? html`
          <div class="pick-list">
            ${state.lessons.slice(0, 40).map((l) => html`
              <button type="button" class="pick${state.picked.has(l.path) ? ' on' : ''}" data-pick="${l.path}">
                <span class="pt">${l.title}</span>
                <span class="pm">${/^@\d{1,2}:\d{2}/m.test(l.body || '') ? 'transcript' : 'no transcript'}</span>
              </button>
            `)}
          </div>
          <div class="pick-acts">
            <button class="btn btn-primary" type="button" data-gen-cards ${state.busy ? raw('disabled') : ''}>
              ${state.busy ? 'Writing…' : 'Generate cards'}
            </button>
          </div>
        ` : empty('video', 'No lessons in the vault', 'Run the lesson seeder to create one .md per indexed video.')}
        ${cardsHTML()}
      `);
    }

    if (state.mode === 'guide') {
      stage.innerHTML = String(html`
        <div class="pick-head">
          <div>
            <b>Build a study guide from selected lessons</b>
            <p class="muted">Pick up to 12. The guide cites each lesson it draws from.</p>
          </div>
          <span class="pick-count">${state.picked.size} selected</span>
        </div>
        ${state.lessons.length ? html`
          <div class="pick-list">
            ${state.lessons.slice(0, 60).map((l) => html`
              <button type="button" class="pick${state.picked.has(l.path) ? ' on' : ''}" data-pick="${l.path}">
                <span class="pt">${l.title}</span>
                <span class="pm">${l.tags && l.tags[0] ? l.tags[0] : ''}</span>
              </button>
            `)}
          </div>
          <div class="pick-acts">
            <button class="btn btn-primary" type="button" data-gen-guide ${state.busy ? raw('disabled') : ''}>
              ${state.busy ? 'Writing…' : 'Generate guide'}
            </button>
          </div>
        ` : empty('video', 'No lessons in the vault', 'Run the lesson seeder first.')}
        ${guideHTML()}
      `);
    }
  }

  async function runAsk(question) {
    state.q = question;
    state.busy = true;
    state.result = null;
    state.error = null;
    paint();
    try {
      state.result = await askRequest('/api/ask/query', { question, ai_mode: aiMode });
    } catch (err) {
      state.error = err.message || 'Ask request failed.';
    } finally {
      state.busy = false;
      paint();
    }
  }

  /* ---- events ---- */

  on(root, 'click', '[data-mode]', (e, b) => {
    state.mode = b.dataset.mode;
    state.cards = null;
    state.guide = null;
    state.picked.clear();
    qsa('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    paint();
  });

  on(root, 'submit', '#askForm', (e) => {
    e.preventDefault();
    const v = qs('#askInput').value.trim();
    if (v) runAsk(v);
  });

  on(root, 'click', '[data-suggest]', (e, b) => runAsk(b.dataset.suggest));

  on(root, 'click', '[data-cite]', (e, b) => {
    const path = b.dataset.cite;
    const sec = Number(b.dataset.sec || 0);
    window.dispatchEvent(new CustomEvent('meridian:open-lesson', { detail: { path, sec } }));
    toast(`Opening <b>${path.split('/').pop().replace('.md', '')}</b> at ${b.textContent.trim()}`, 'Citation');
  });

  on(root, 'click', '[data-pick]', (e, b) => {
    const p = b.dataset.pick;
    if (state.picked.has(p)) state.picked.delete(p);
    else {
      if (state.mode === 'cards') state.picked.clear();
      if (state.picked.size >= 12) { toast('12 lessons is the limit for one guide', 'Guide'); return; }
      state.picked.add(p);
    }
    paint();
  });

  on(root, 'click', '[data-gen-cards]', async () => {
    if (!status.configured) {
      state.cards = { ok: false, error: status.reason };
      paint();
      return;
    }
    const path = [...state.picked][0];
    if (!path) { toast('Pick a lesson first', 'Flashcards'); return; }
    state.busy = true; paint();
    try {
      state.cards = await askRequest('/api/ask/flashcards', { path, count: 6, ai_mode: aiMode });
    } catch (err) {
      state.cards = { ok: false, error: err.message || 'Flashcard generation failed.' };
    } finally {
      state.busy = false; paint();
    }
  });

  on(root, 'click', '[data-save-cards]', async () => {
    if (!state.cards || !state.cards.ok) return;
    const lines = state.cards.cards.map((c) => `- **${c.q}** → ${c.a}${c.ts ? ` (@${c.ts})` : ''}`);
    const title = `Flashcards · ${state.cards.lesson}`;
    await saveNote({
      title,
      body: `# ${title}\n\n${lines.join('\n')}\n\nSource: [[${state.cards.lesson}]]\n`,
      tags: ['flashcards'],
      lesson: state.cards.path,
    });
    toast(`Saved <b>${title}</b> to the vault`, 'Flashcards');
  });

  on(root, 'click', '[data-gen-guide]', async () => {
    if (!status.configured) {
      state.guide = { ok: false, error: status.reason };
      paint();
      return;
    }
    if (!state.picked.size) { toast('Pick at least one lesson', 'Guide'); return; }
    state.busy = true; paint();
    try {
      state.guide = await askRequest('/api/ask/guide', {
        paths: [...state.picked],
        title: 'Study guide',
        ai_mode: aiMode,
      });
    } catch (err) {
      state.guide = { ok: false, error: err.message || 'Study guide generation failed.' };
    } finally {
      state.busy = false; paint();
    }
  });

  on(root, 'click', '[data-save-guide]', async () => {
    if (!state.guide || !state.guide.ok) return;
    const title = `Study guide · ${new Date().toISOString().slice(0, 10)}`;
    await saveNote({ title, body: state.guide.markdown, tags: ['guide'] });
    toast(`Saved <b>${title}</b> to the vault`, 'Guide');
  });

  paint();
}
