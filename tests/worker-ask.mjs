import assert from 'node:assert/strict';
import worker from '../worker.js';

const originalFetch = globalThis.fetch;
const requests = [];
let currentUser = {
  id: 'user-a',
  email: 'a@example.test',
  email_confirmed_at: '2026-12-09T12:00:00Z',
};
const notes = [{
  path: 'lessons/window-frames.md',
  title: 'Window frames',
  body: [
    '# Window frames',
    '## Transcript',
    '@00:10 A window frame defines which rows are included around the current row.',
    '@00:30 The frame affects a window aggregate without changing the result row count.',
    '@00:50 A frame can use preceding rows, following rows, or both.',
  ].join('\n'),
  kind: 'lessons',
  tags: [],
  lesson: '',
  updated_at: '2026-12-09T12:00:00Z',
}];

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input);
  requests.push({ url, init });
  if (url.pathname === '/auth/v1/user') {
    return Response.json(currentUser);
  }
  if (url.pathname === '/rest/v1/user_vault_notes') {
    assert.equal(url.searchParams.get('user_id'), 'eq.user-a');
    assert.equal(url.searchParams.get('kind'), 'in.(lessons,notes)');
    assert.equal(new Headers(init.headers).get('Authorization'), 'Bearer scoped-test-token');
    return Response.json(notes);
  }
  if (url.hostname === 'provider.test') {
    assert.equal(new Headers(init.headers).get('Authorization'), 'Bearer server-only-key');
    const body = JSON.parse(init.body);
    assert.match(body.messages[1].content, /window frames/i);
    return Response.json({
      choices: [{ message: { content: 'A window frame defines the rows around the current row. [1]' } }],
    });
  }
  throw new Error(`Unexpected request: ${url}`);
};

const env = {
  SUPABASE_URL: 'https://supabase.example.test',
  SUPABASE_ANON_KEY: 'public-anon-key',
  ASSETS: { fetch: async () => new Response('asset') },
};

try {
  const assetResponse = await worker.fetch(
    new Request('https://meridian.example.test/'),
    env,
  );
  assert.equal(await assetResponse.text(), 'asset');

  const unauthenticated = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/status'),
    env,
  );
  assert.equal(unauthenticated.status, 401);
  assert.equal(requests.length, 0, 'unauthenticated callers must not trigger upstream queries');

  const oversized = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/query', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question: 'x'.repeat(33 * 1024) }),
    }),
    env,
  );
  assert.equal(oversized.status, 413);
  assert.equal(requests.length, 0, 'oversized requests must be rejected before external calls');

  currentUser = { id: 'user-a', email: 'a@example.test', email_confirmed_at: null };
  const unverified = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/status', {
      headers: { Authorization: 'Bearer scoped-test-token' },
    }),
    env,
  );
  assert.equal(unverified.status, 403);
  assert.equal(requests.filter(({ url }) => url.pathname === '/rest/v1/user_vault_notes').length, 0);
  currentUser.email_confirmed_at = '2026-12-09T12:00:00Z';

  const statusResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/status', {
      headers: { Authorization: 'Bearer scoped-test-token' },
    }),
    env,
  );
  const status = await statusResponse.json();
  assert.equal(statusResponse.status, 200);
  assert.equal(status.configured, true);
  assert.equal(status.ai_configured, false);
  assert.equal(status.lessons, 1);
  assert.equal(status.chunks, 1);

  const localResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/query', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question: 'What does a window frame define?', ai_mode: 'local' }),
    }),
    env,
  );
  const local = await localResponse.json();
  assert.equal(localResponse.status, 200);
  assert.equal(local.found, true);
  assert.equal(local.citations[0].path, 'lessons/window-frames.md');
  assert.match(local.answer, /\[1\]/);
  assert.equal(requests.some(({ url }) => url.hostname === 'provider.test'), false);

  const cardsResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/flashcards', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ path: 'lessons/window-frames.md', count: 3, ai_mode: 'local' }),
    }),
    env,
  );
  const cards = await cardsResponse.json();
  assert.equal(cardsResponse.status, 200);
  assert.equal(cards.ok, true);
  assert.ok(cards.cards.length > 0);
  assert.equal(cards.cards.every((card) => card.ts_valid), true);

  const guideResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/guide', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paths: ['lessons/window-frames.md'], ai_mode: 'local' }),
    }),
    env,
  );
  const guide = await guideResponse.json();
  assert.equal(guideResponse.status, 200);
  assert.equal(guide.ok, true);
  assert.match(guide.markdown, /\[1\]/);
  assert.equal(guide.citations[0].path, 'lessons/window-frames.md');

  const unconfiguredAiResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/query', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question: 'What does a window frame define?', ai_mode: 'ai' }),
    }),
    env,
  );
  assert.equal(unconfiguredAiResponse.status, 503);
  assert.match((await unconfiguredAiResponse.json()).error, /provider key is configured/);

  const providerEnv = {
    ...env,
    MERIDIAN_LLM_BASE: 'https://provider.test/v1',
    MERIDIAN_LLM_KEY: 'server-only-key',
    MERIDIAN_LLM_MODEL: 'test-model',
    AI_LIMITER: {
      async limit({ key }) {
        assert.equal(key, 'user-a');
        return { success: true };
      },
    },
  };
  const aiResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/query', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question: 'What does a window frame define?', ai_mode: 'ai' }),
    }),
    providerEnv,
  );
  const ai = await aiResponse.json();
  assert.equal(aiResponse.status, 200);
  assert.equal(ai.found, true);
  assert.match(ai.answer, /\[1\]/);
  assert.equal(JSON.stringify(ai).includes('server-only-key'), false);
  assert.equal(requests.filter(({ url }) => url.hostname === 'provider.test').length, 1);

  const limitedResponse = await worker.fetch(
    new Request('https://meridian.example.test/api/ask/query', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer scoped-test-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question: 'What does a window frame define?', ai_mode: 'ai' }),
    }),
    {
      ...providerEnv,
      AI_LIMITER: { limit: async () => ({ success: false }) },
    },
  );
  assert.equal(limitedResponse.status, 429);
  assert.match((await limitedResponse.json()).error, /limit reached/);
  assert.equal(requests.filter(({ url }) => url.hostname === 'provider.test').length, 1);
} finally {
  globalThis.fetch = originalFetch;
}

console.log('Cloudflare Ask authentication, owner scoping, local-only behavior and provider isolation passed.');
