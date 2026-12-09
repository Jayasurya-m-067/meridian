# Meridian deployment and Supabase setup

This branch now includes a Cloudflare Workers static-assets configuration and an authenticated Ask Worker. A Wrangler dry-run passed, but no production deployment was made. The configuration names a new Worker, `meridian`; it does not replace the separate live `meridianac` Worker. Do not switch domains or remove either repository until the new deployment and account-isolation checks pass.

## 1. Configure Supabase Auth

1. Create or select the intended Supabase project.
2. Enable email/password sign-in and require email confirmation.
3. Configure an SMTP provider suitable for production delivery.
4. Set the signup confirmation email template to display the one-time token (`{{ .Token }}`), because Meridian submits that code with `verifyOtp({ type: 'signup' })`.
5. Set the correct Site URL and allow-list the exact HTTPS application origin used by signup and password recovery.
6. Test delivery, expired/incorrect OTP handling, resend and password-reset links with owner-controlled test accounts.

Email delivery is not verified by this repository or by the presence of the signup form.

## 2. Apply and inspect the database migration

Apply `supabase/migrations/202612090001_private_workspace.sql` to the intended project using the Supabase CLI or SQL editor. Do not create duplicate tables manually. Confirm:

- `user_state`, `user_vault_notes`, and `user_videos` exist with RLS enabled.
- Policies restrict records to `auth.uid()` and verified accounts.
- Bucket `meridian-videos` exists and is private.
- Storage policies restrict each object to the first path segment matching the authenticated UUID.
- No other permissive policies on `storage.objects` or these tables override the intended restrictions.

The SQL is version-controlled. REST checks find the three workspace tables and deny anonymous access. The user also confirmed in SQL Editor that RLS is enabled, expected owner policies exist, and `meridian-videos` is private. Authenticated RLS and Storage behavior must still be tested with accounts before production use.

## 3. Add public browser configuration

Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `assets/js/supabase-config.js` to the intended project's URL and public anon/publishable key. These values are visible to browser users and are not secrets. Never put a service-role key, SMTP password, or other privileged credential in this file or any frontend asset.

The repository has no frontend build-time secret injection. Keep the public values scoped to the intended environment and review the diff before committing configuration changes.

## 4. Configure Cloudflare Worker variables and secrets

The Worker reads configuration from its Cloudflare environment; values are not embedded in browser JavaScript or the repository:

- `SUPABASE_URL`: the intended project's HTTPS URL.
- `SUPABASE_ANON_KEY`: that project's public anon/publishable key.
- `MERIDIAN_LLM_KEY`: optional provider key. Keep it as a Worker secret. Do not paste it into chat, commit it, or put it in `assets/js/supabase-config.js`.
- `MERIDIAN_LLM_BASE` and `MERIDIAN_LLM_MODEL`: configure these as Worker variables for the provider. The default endpoint/model is OpenAI-compatible. Gemini and OpenRouter expose compatible endpoints; direct Anthropic/Claude API is not supported by this adapter.

Configure these in Cloudflare Dashboard > Workers & Pages > `meridian` > Settings > Variables and Secrets, or use `npx wrangler secret put <NAME>` from a trusted local terminal. A secret is optional for local-only Ask; without it, AI-assisted requests fail clearly and local-only mode remains usable.

For Gemini, set `MERIDIAN_LLM_BASE` to `https://generativelanguage.googleapis.com/v1beta/openai`, set `MERIDIAN_LLM_MODEL` to a currently available Gemini model from Google AI Studio, and add the AI Studio key as the value of the `MERIDIAN_LLM_KEY` secret. For OpenRouter, use `https://openrouter.ai/api/v1` and a model identifier supported by that account. The selected model's capabilities and provider quota are account-specific.

The Wrangler config rate-limits AI generation to 10 requests per authenticated user per minute per Cloudflare location. This is a burst guard, not a hard monthly spending cap; also set provider-side quota/billing limits. The API key authorizes provider access but does not guarantee correct answers. Meridian limits answers to retrieved private Vault excerpts and validates citation IDs, but model output still needs user judgment. AI-assisted mode sends those excerpts to the selected provider and may incur charges.

## 5. Deploy the new Worker

After adding the required Supabase values (and optionally the provider configuration/key):

1. Authenticate Wrangler to the intended Cloudflare account on a trusted machine.
2. From the repository root, run `npx wrangler deploy`.
3. Use the resulting `meridian.<account>.workers.dev` URL for the initial smoke test. This is separate from the existing `meridianac.meridianhub.workers.dev` deployment.
4. Verify static asset loading, `/api/ask/status` returning 401 without a bearer token, authenticated Ask using each owner's Vault, and the two-account test plan before attaching a production domain.

The `.assetsignore` file prevents Python/local data, migrations, tests, and audit documents from being published as static assets. The Worker serves the SPA assets from `index.html` and handles same-origin `/api/ask/*` routes.

## 6. Other static hosting

- Serve the repository root over HTTPS so `index.html`, `assets/`, and `supabase-config.js` resolve consistently.
- Configure host response headers/caching for static assets as appropriate; do not cache authenticated Supabase responses in a shared CDN cache.
- Use the exact host origin in Supabase's Site URL and redirect allow-list.
- The app uses hash routes, so authentication should return to the same `index.html` origin. Do not expose `server.py` as a public API.
- `vercel.json` contains limited static-host settings. Vercel deployment does not run `worker.js`; Ask needs a compatible authenticated serverless backend on that host.
- The README demo link points to a separate `meridianac` deployment and does not prove that `meridian` is deployed there.
- For local development, Ask can use the loopback Python server. For Cloudflare, `worker.js` implements verified-user authentication, RLS-scoped Vault reads, extractive local mode, optional server-side LLM calls and citation checks. The Worker implementation has mock tests only and is not deployed; production behavior remains unverified.

No automatic deployment was performed. Wrangler is not installed persistently in this workspace and no Cloudflare account token is configured here.

## 7. Run authenticated Ask locally

- Start Meridian with `python server.py`; the server is intentionally loopback-bound.
- Ask reads `SUPABASE_URL` and `SUPABASE_ANON_KEY` from `assets/js/supabase-config.js` (or the `MERIDIAN_SUPABASE_URL` and `MERIDIAN_SUPABASE_ANON_KEY` server environment variables). These are public project values; no service-role key is used.
- Ask defaults to account-persisted **Local-only** mode, which uses extractive retrieval and does not call an AI provider. The separate **AI-assisted** setting is an explicit opt-in.
- For model-generated answers, flashcards and study guides in AI-assisted mode, configure `MERIDIAN_LLM_KEY` in the local server process environment. If the key is absent, Ask falls back locally.
- In AI-assisted mode, retrieved private note excerpts are sent by the server to the configured OpenAI-compatible provider. Review that provider's data handling and retention terms before using personal notes.
- Do not expose or reverse-proxy the Python server publicly. A production Ask endpoint needs a separately deployed authenticated backend with server-side model credentials and the same user/RLS checks.

## 8. Verify before production use

Run the full test sequence in `MERIDIAN_TEST_REPORT.md`, including two distinct verified users, cross-account negative checks, storage upload/read/delete, password recovery, and anonymous/unverified RLS checks. Inspect the browser console and responsive layouts. Record the exact project, migration revision, and results.

Until these checks pass, authentication email delivery, database/Storage isolation and production readiness remain **unverified**. The local Python server and its shared state/Vault APIs are development-only and must remain loopback-bound.
