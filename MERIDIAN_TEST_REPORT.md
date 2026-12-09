# Meridian test report

**Scope:** authentication, account isolation, Ask, Settings cost controls and account export, Reports and analytics date windows in the current workspace. The approved Calendar UI was not modified. No real user account, password, or OTP was used; read-only Supabase endpoints were queried, and no production configuration was changed.

## Executed checks

| Check | Result | Evidence / limits |
|---|---|---|
| `python -m unittest discover -s tests -v` | Passed | Seven focused tests verify per-request workspace isolation, owner-filtered PostgREST access with the caller token, private flashcard/guide sources, citation timestamp seconds, rejection without a bearer token, local-only model bypass, and API default-to-local/explicit-AI opt-in. Uses mocks/in-memory fixtures; not a live Supabase test. |
| `node tests/analytics-window.mjs` | Passed | Freezes the date to 15 April 2027, verifies new-account Notes are empty while existing notes are preserved, and confirms the 84-day heatmap and six-week trend include current-day activity. |
| `node tests/workspace-export.mjs` | Passed | Verifies export structure contains account workspace and Vault content, includes only allow-listed private video metadata, excludes auth tokens/object paths/signed URLs, and rejects incomplete inputs. |
| `node tests/worker-ask.mjs` | Passed | Mocked Worker tests verify missing bearer rejection, unverified-user and oversized-request rejection, caller-token/owner-filtered Vault access, local query/flashcard/guide behavior, AI-key-missing and rate-limit errors, and server-only provider-key use with citation validation. No real Supabase or provider request is made. |
| `npx --yes wrangler@4 deploy --dry-run --outdir <temp>` | Passed | Wrangler 4.172.1 parsed the Cloudflare config, compiled `worker.js`, and recognized the `ASSETS`, `AI_LIMITER`, and API-first route configuration. This is a dry-run, not a deployment or live endpoint test. |
| Current `StudyHandler` Ask route, ephemeral loopback port | Passed | Runtime request to `/api/ask/status` without a bearer token returned HTTP 401. No user account or private notes were accessed. |
| Existing listener on port 8099 | Inconclusive | It returned HTTP 200 for `/api/ask/status` without a bearer token, but the listener could not be attributed to the current source checkout. It was left running and untouched; the current handler was tested separately on an ephemeral port. |
| `git diff --check` | Passed | No whitespace errors in the tracked working-tree changes checked. |
| `node --check` on changed JavaScript files | Passed | JavaScript syntax validation only; it does not execute browser modules or exercise Supabase calls. |
| Settings/Reports code review | Passed for source-level behavior | Unsupported settings/report controls and fabricated session counts were removed; browser interactions were not exercised. |
| Review of Supabase config | Passed | `assets/js/supabase-config.js` contains the public project URL and publishable key; no service-role key is present. |
| Navigation-to-route comparison | Passed | Board, Vault and Ask IDs are registered in `assets/js/router.js`; source comparison only. |
| Calendar file change check | Passed | No Calendar screen/style source was modified. No visual browser regression check was performed. |
| Supabase Auth settings (read-only) | Passed | `GET /auth/v1/settings` returned HTTP 200; email sign-in is enabled and email confirmation is required for the configured project. This does not verify actual SMTP delivery. |
| Authenticated workspace tables, anonymous access (read-only) | Passed for anonymous denial | Requests to `user_state`, `user_vault_notes`, and `user_videos` each returned HTTP 401 / PostgreSQL `42501 permission denied`. This demonstrates anonymous access is blocked; it does not verify owner access or RLS behavior for signed-in accounts. An earlier check returned `PGRST205`; a later check found the tables. |
| Table RLS flags and policies | Passed for configuration presence | User-provided SQL Editor output was reviewed and shows `relrowsecurity = true` for all three workspace tables and the expected verified-owner policies. This verifies configuration presence, not cross-account enforcement with authenticated users. |
| `meridian-videos` Storage bucket | Passed for configuration presence | User-provided SQL Editor output was reviewed and shows the bucket exists with `public = false` and a 2 GiB limit. Owner-scoped read/upload/update/delete policies are present. No authenticated upload or cross-account download test was run. Existing `meridian-media` policies explicitly target a different bucket. |

## Not run

- The repository had no pre-existing test runner or suite; `tests/test_ask_workspace.py` now provides a focused standard-library `unittest` suite.
- The new Ask unit tests do not exercise live token validation, PostgREST/RLS, an LLM provider, browser rendering, or Supabase-backed account separation.
- The migration was not executed by this agent. The user reports running it in SQL Editor, and supplied policy output was reviewed; REST checks find the three tables and deny anonymous access. Authenticated owner enforcement remains unverified.
- No real signup, OTP delivery/verification, resend, password login, recovery email, reset, or logout.
- No two-account test of first-time empty workspace, returning restore, cross-account reads/writes, cache separation, Vault, or video objects.
- No authenticated RLS/Storage policy enforcement test; additional target-project policies beyond the supplied output remain uninspected.
- No private upload, signed URL, delete, large-file playback, or expiry test.
- No browser/console, keyboard/accessibility, or six-viewport responsive sweep (1440, 1280, 1024, 768, 390, 360 px).
- No authenticated server/browser integration test for Ask, media folder, account export or restore. Export serialization is unit-tested, but the live Vault/video fetch and browser download were not exercised. The isolated local-server check covered only rejection of an unauthenticated Ask request.
- The new Cloudflare Worker Ask service has not been deployed; the tests above use mocked Supabase and provider responses only.
- No production Cloudflare deployment, live authenticated Worker request, or provider call.
- No live Cloudflare deployment smoke test or Vercel deployment verification.

## Required test run after external setup

Create two separate owner-controlled test accounts only after configuring the intended Supabase project. Verify: (1) unverified user cannot open state; (2) signup OTP is delivered and correct code unlocks account A; (3) account A saves a unique task, note and video; (4) account B starts with empty personal state and cannot query or fetch A's records/objects even by guessing IDs/paths; (5) B's changes do not affect A; (6) logout/login restores each account; (7) password reset works; and (8) anonymous requests are denied by SQL policies. Record actual project settings and results before claiming production readiness.
