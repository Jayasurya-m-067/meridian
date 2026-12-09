# Meridian auth and workspace implementation plan

**Scope:** account sign-in, user-scoped state, private video storage, deployment readiness, tests and documentation in `Jayasurya-m-067/meridian`. Preserve the existing visual system and working local study features. Do not deploy or change production services.

## Baseline and constraints

The app is static ES modules with a loopback Python server and had no existing Supabase integration at baseline. The browser now consumes the user-provided public Supabase URL and publishable key from `assets/js/supabase-config.js`; no service-role key is used client-side. App startup fails closed if this public configuration is absent. No account data will be read before a confirmed email identity exists. The database migration is not yet visible through the project's REST schema.

## Target data architecture

1. **Identity and verification:** Supabase Auth is the source of identity. New accounts use `signUp({ email, password })`, then `verifyOtp({ email, token, type: 'signup' })`. Existing accounts use `signInWithPassword`. Recovery uses `resetPasswordForEmail` and `updateUser`; logout uses local-scope sign-out. The app checks confirmation server-side and client-side before activating workspace state.
2. **Workspace state:** persist the existing nine state keys as a single `user_state` row keyed by `auth.uid()`. Enable RLS and authenticated-owner-only `SELECT/INSERT/UPDATE`; deny anon and unverified users. The browser cache is keyed by auth UUID, not shared origin. Serialize writes and fence async loads/saves with an account generation so a late response from a previous identity cannot hydrate or overwrite the next one.
3. **Legacy recovery:** never fetch/import the local Python `/api/state` or `study-data.json` into cloud accounts. Legacy browser keys have no verified owner, so keep them untouched and do not import them into an account. Restore only a cache already keyed by the authenticated UUID, and write only when the remote row is still absent. Do not write an empty/default payload over remote state.
4. **Vault notes:** replace the global `meridian-vault-v1` fallback with rows in an RLS-protected per-user table. The authenticated browser app uses this cloud adapter in both static and local-server modes; the old Python filesystem API remains unauthenticated local tooling and is not connected to account workspaces.
5. **Video objects:** provision a private Supabase Storage bucket and metadata table. Store objects beneath the owner's UUID, use RLS ownership policies and short-lived signed read URLs; never persist public URLs or expose a service-role key. Keep local folder and loopback playback available where configured.
6. **UI:** add a minimal account/auth gate and account/settings actions using the existing type, spacing, colors and responsive layout. Do not redesign Calendar or the application shell.
7. **Deployment:** keep production deployment manual. Document the required Supabase Auth email template, redirect URLs, RLS/migration, bucket, static host variables/configuration, HTTPS and smoke tests.

## Phased implementation

### Phase 1 — Audit (completed before runtime edits)

- Inventory tracked source, actual Git remote/branch, local server/API paths, persistence, routes, deployment config and feature limitations.
- Record baseline findings in `MERIDIAN_FULL_AUDIT.md`.
- Do not infer the `meridianac` host is the deployment for this repository.

### Phase 2 — Schema and auth gate

- Add version-controlled Supabase SQL for verified-user checks, `user_state`, per-user Markdown notes, private video metadata, RLS and Storage object policies.
- Add an empty public frontend config module and a Supabase client/auth adapter.
- Make app startup render only auth/setup UI until a confirmed user is present; keep protected screen boot behind successful UUID-scoped state hydration.
- Implement signup + email code verification, password sign-in, password recovery/reset, resend verification and secure sign-out.

### Phase 3 — Per-account persistence and media

- Refactor the existing state store to hydrate/save the authenticated user's UUID row and that UUID's local cache.
- Fence state-switch/load/save races; avoid fallback reads from `/api/state` in cloud-auth mode.
- Leave unscoped legacy browser values untouched; their owner cannot be established. Never migrate the shared server JSON file.
- Move the static-host Vault persistence to a user-owned table.
- Add private upload/list/delete/signed-read support for owned videos and integrate playback without changing existing local media behavior.

### Phase 4 — Account UI and compatibility

- Replace the fixed account display with authenticated account status and sign-out.
- Preserve the current app shell, themes, route behavior, and Calendar styling.
- Keep server/local-only APIs documented as trusted loopback development tools, not public multi-user endpoints.

### Phase 5 — Verification and documentation

- Add focused tests for state isolation, migration no-overwrite behavior, auth gating and storage key construction/policies.
- Run all checks supported by this repository and record exact output/status in `MERIDIAN_TEST_REPORT.md`.
- Write `MERIDIAN_SECURITY_AUDIT.md` and `MERIDIAN_DEPLOYMENT_GUIDE.md`; distinguish checked code from unavailable dashboard/deployment verification.
- Do not create real users, request credentials/OTP, deploy, or claim production readiness where external setup is absent.

## Acceptance criteria

- Unconfigured deployment displays setup guidance and does not initialize protected state.
- Signup does not hydrate state before a valid email verification code is accepted; password login is used for returning users.
- Recovery/reset and local sign-out are explicit and errors are visible.
- Every cloud row/object/note has a UUID owner; database and storage access are enforced by RLS, not UI filters.
- Auth account changes cannot expose stale previous-account state or race cloud writes.
- A non-empty cloud record is never replaced with local defaults. Neither legacy global browser state nor shared Python state is imported.
- Browser cache keys are UUID-scoped. Empty state is only created for a genuinely absent account record.
- Private video bucket objects cannot be read anonymously; ownership path and signed playback are enforced.
- Existing themes, navigation and calendar typography/layout remain intact.
- Missing Supabase/Cloudflare dashboard work and all unrun real-service tests are plainly reported.

## External setup still required

The implementation cannot create or configure a Supabase project from this repository. Before a hosted login can succeed, the owner must:

1. Create/select the intended Supabase project and configure password auth, email confirmation, SMTP/email OTP template, site URL and redirect allow-list.
2. Apply the committed SQL migration and create/verify the private video bucket/policies.
3. Configure the public project URL and anon/publishable key in the frontend config (both are intended to be public; never enter a service-role key). This workspace now has those public values configured.
4. Configure the static host for this repository and verify HTTPS redirects, asset caching and SPA routes.
5. Run the two-account isolation, email delivery, recovery, storage ownership and deployment smoke tests from the guide.

These are explicit production blockers until performed and tested.

## Implementation status

The code now provides the auth gate, email/password signup and login, signup OTP entry/resend, password recovery/reset, local sign-out, UUID-scoped state/cache, account-specific theme/rail preferences, Vault table access, and private video metadata/object operations. The Python state and Vault APIs are not used by the authenticated browser persistence path. Ask requests are disabled in this client until a user-scoped backend exists; the local Python service remains loopback-only.

The legacy `sm-state-v1` and `meridian-vault-v1` browser values are deliberately left in place but not imported: the old data has no authenticated owner mapping, so automatic association would risk assigning another person's data. A verified, owner-aware recovery procedure is not implemented. See the audit, security and test reports for confirmed limitations. The public Supabase config is now populated. Auth settings show email enabled and confirmation required, and anonymous REST requests to the three workspace tables are denied; this does not verify OTP delivery, authenticated RLS policies, Storage ownership, returning-account restoration or two-account isolation.

The approved Calendar design was not edited. No production service was changed or deployed.
