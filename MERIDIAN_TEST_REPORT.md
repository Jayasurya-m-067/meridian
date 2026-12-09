# Meridian test report

**Scope:** authentication and account-isolation code in the current workspace. The approved Calendar UI was not modified. No real account, password, OTP, Supabase project, or production service was used.

## Executed checks

| Check | Result | Evidence / limits |
|---|---|---|
| `git diff --check` | Passed | No whitespace errors in the tracked working-tree changes checked. |
| `node --check` on changed JavaScript files | Passed | All 13 JavaScript files changed since baseline parsed successfully with Node v24.14.1. Syntax validation only; it does not execute browser modules or exercise Supabase calls. |
| Review of Supabase config | Passed | `assets/js/supabase-config.js` contains the public project URL and publishable key; no service-role key is present. |
| Navigation-to-route comparison | Passed | Board, Vault and Ask IDs are registered in `assets/js/router.js`; source comparison only. |
| Calendar file change check | Passed | No Calendar screen/style source was modified. No visual browser regression check was performed. |
| Supabase Auth settings (read-only) | Passed | `GET /auth/v1/settings` returned HTTP 200; email sign-in is enabled and email confirmation is required for the configured project. This does not verify actual SMTP delivery. |
| Authenticated workspace tables, anonymous access (read-only) | Passed for anonymous denial | Requests to `user_state`, `user_vault_notes`, and `user_videos` each returned HTTP 401 / PostgreSQL `42501 permission denied`. This demonstrates anonymous access is blocked; it does not verify owner access or RLS behavior for signed-in accounts. An earlier check returned `PGRST205`; a later check found the tables. |
| Table RLS flags and policies | Passed for configuration presence | User-provided SQL Editor output shows `relrowsecurity = true` for all three workspace tables and the expected owner-only policies. This verifies configuration presence, not cross-account enforcement with authenticated users. |
| `meridian-videos` Storage bucket | Passed for configuration presence | User-provided SQL Editor output shows the bucket exists with `public = false` and a 2 GiB limit. Owner-scoped read/upload/update/delete policies are present. No authenticated upload or cross-account download test was run. Existing `meridian-media` policies explicitly target a different bucket. |

## Not run

- No repository test suite was available: the baseline has no package manifest or configured test runner.
- The migration was not executed by this agent. The user reports running it in SQL Editor; REST checks now find the three tables and deny anonymous access, but the SQL Editor result, RLS policy definitions and bucket configuration have not been independently inspected.
- No real signup, OTP delivery/verification, resend, password login, recovery email, reset, or logout.
- No two-account test of first-time empty workspace, returning restore, cross-account reads/writes, cache separation, Vault, or video objects.
- No RLS/storage policy enforcement test; target-project pre-existing policies are unknown.
- No private upload, signed URL, delete, large-file playback, or expiry test.
- No browser/console, keyboard/accessibility, or six-viewport responsive sweep (1440, 1280, 1024, 768, 390, 360 px).
- No local Python API, media folder, or backup integration test.
- No Cloudflare/Vercel configuration or deployment smoke test.

## Required test run after external setup

Create two separate owner-controlled test accounts only after configuring the intended Supabase project. Verify: (1) unverified user cannot open state; (2) signup OTP is delivered and correct code unlocks account A; (3) account A saves a unique task, note and video; (4) account B starts with empty personal state and cannot query or fetch A's records/objects even by guessing IDs/paths; (5) B's changes do not affect A; (6) logout/login restores each account; (7) password reset works; and (8) anonymous requests are denied by SQL policies. Record actual project settings and results before claiming production readiness.
