# Meridian deployment and Supabase setup

This repository is not currently configured for a production deployment. Do not deploy until the following project-specific steps are completed and tested. No production service has been changed by this work.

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

## 4. Configure static hosting

- Serve the repository root over HTTPS so `index.html`, `assets/`, and `supabase-config.js` resolve consistently.
- Configure host response headers/caching for static assets as appropriate; do not cache authenticated Supabase responses in a shared CDN cache.
- Use the exact host origin in Supabase's Site URL and redirect allow-list.
- The app uses hash routes, so authentication should return to the same `index.html` origin. Do not expose `server.py` as a public API.
- `vercel.json` contains limited static-host settings; there is no verified Cloudflare project binding, Wrangler config, deployment workflow, or production host configuration in this repository.
- The README demo link points to a separate `meridianac` deployment and does not prove that `meridian` is deployed there.
- Ask, flashcards and study guides currently require the loopback Python server. Its Ask routes validate a Supabase bearer token and read the user's Vault rows through RLS, but no hosted authenticated Ask function is configured. Ask will remain unavailable on static hosting until such a backend is deployed.

No automatic deployment was performed.

## 5. Run authenticated Ask locally

- Start Meridian with `python server.py`; the server is intentionally loopback-bound.
- Ask reads `SUPABASE_URL` and `SUPABASE_ANON_KEY` from `assets/js/supabase-config.js` (or the `MERIDIAN_SUPABASE_URL` and `MERIDIAN_SUPABASE_ANON_KEY` server environment variables). These are public project values; no service-role key is used.
- Ask defaults to account-persisted **Local-only** mode, which uses extractive retrieval and does not call an AI provider. The separate **AI-assisted** setting is an explicit opt-in.
- For model-generated answers, flashcards and study guides in AI-assisted mode, configure `MERIDIAN_LLM_KEY` in the local server process environment. If the key is absent, Ask falls back locally.
- In AI-assisted mode, retrieved private note excerpts are sent by the server to the configured OpenAI-compatible provider. Review that provider's data handling and retention terms before using personal notes.
- Do not expose or reverse-proxy the Python server publicly. A production Ask endpoint needs a separately deployed authenticated backend with server-side model credentials and the same user/RLS checks.

## 6. Verify before production use

Run the full test sequence in `MERIDIAN_TEST_REPORT.md`, including two distinct verified users, cross-account negative checks, storage upload/read/delete, password recovery, and anonymous/unverified RLS checks. Inspect the browser console and responsive layouts. Record the exact project, migration revision, and results.

Until these checks pass, authentication integration, email delivery, database/Storage isolation and production readiness remain **unverified**. The local Python server and its shared state/Vault APIs are development-only and must remain loopback-bound.
