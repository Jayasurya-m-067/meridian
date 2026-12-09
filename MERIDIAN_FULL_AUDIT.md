# Meridian full audit

**Repository:** `Jayasurya-m-067/meridian`  
**Audited revision:** `96bb559` (`main` at audit time)  
**Audit date:** 2026-12-09  
**Scope:** tracked application code, local Python server and APIs, persistence, feature behavior, and deployment configuration. No production service was changed.

## Executive summary

At the audited baseline (`96bb559`), Meridian was a no-build, static ES-module application with an optional loopback-only Python server and no authentication or ownership boundary. The audit found origin-wide browser keys and shared local files. Since then, Supabase authentication, UUID-scoped workspace persistence, RLS policies and private video storage have been implemented. Ask now has a token-authenticated local API that reads the signed-in user's Vault rows through Supabase RLS; static hosting still has no Ask backend.

The front end has a real, substantial study workflow, but multiple routes are illustrative or partial: several seeded screens and reports still contain fixed demo content, and Settings advertises controls that are not wired to persist all their values. The codebase has no package manifest or automated test suite. The repository has `vercel.json`, but no Cloudflare/Vercel project binding, Wrangler configuration, GitHub Actions deployment workflow, Supabase configuration, or deploy credentials. The README's live-demo link points to `meridianac.meridianhub.workers.dev`; that URL is not evidence that this `meridian` repository is currently deployed there, and no live service was authenticated or modified.

## Repository and deployment evidence

- Sanitized Git remote: `https://github.com/Jayasurya-m-067/meridian.git`; current work started from `main` at `96bb559`.
- 64 tracked files; no `package.json`, test runner configuration, Supabase directory, database migration, or CI/deployment workflow was present.
- `vercel.json` only enables clean URLs and an asset cache header.
- `README.md` describes static hosting and a separate local Python mode. It documents `/api/state` as unavailable on static hosts.
- The README demo URL uses the `meridianac` host. Its origin and deployment status were not verified and must not be conflated with this repository.
- No Cloudflare/Vercel dashboard access, production secrets, Supabase project, email provider, or deployed environment was available for verification.

## Architecture and data flows

### Browser application

- `index.html` loads the stylesheets and `assets/js/app.js`; there is no compile/build step.
- `assets/js/app.js` initializes chrome, then calls `initStore()` before starting `assets/js/router.js`.
- `assets/js/router.js` lazy-loads the 14 routes.
- `assets/js/data.js` supplies static/generated curriculum data and a hard-coded display identity (`USER`).
- `assets/js/store.js` is the state hub. It reads/writes `sm-state-v1` in origin-wide `localStorage`, and attempts `GET/POST /api/state`. Its nine state keys are `progress`, `tasks`, `dailyLog`, `focusLog`, `focusSessions`, `revision`, `notes`, `settings`, and `clips`.
- `assets/js/modules/vault/vault-client.js` separately reads/writes the origin-wide `meridian-vault-v1` key when the Python API is absent.
- `assets/js/chrome.js` keeps theme and rail preferences in `sm-theme` and `sm-rail`; the account-like sidebar uses the fixed `USER` object and has no authentication behavior.
- `assets/js/screens/notes.js` is a legacy notes feature persisted inside `store.js`; `assets/js/modules/vault/notes-vault.js` is the newer Markdown vault with a separate persistence path.

### Python server and APIs

- `server.py` binds `ThreadingServer` to `127.0.0.1`, not a public interface. It stores a single `study-data.json` in the repository directory and has no user or authentication model.
- `GET/POST /api/state` in `server.py` return or merge the entire shared state object with no authentication, ownership check, request-size cap, or origin/CSRF check. This is a local-only API under the current bind; it is not a suitable multi-user production API.
- `/api/rescan`, `/api/backup`, `/api/focus-guard`, and `/media/*` are local Python endpoints. `/media/*` resolves and checks a path against `MEDIA_ROOT`; the focus guard can terminate named Windows processes.
- `modules/vault/vault_api.py` serves and mutates one filesystem vault. It does not authenticate callers; its trust boundary is the loopback-only Python server.
- `modules/vault/vault.py` implements Markdown persistence, traversal checks, search and migration helpers. `write_note(rel=...)` resolves inside the vault root but does not restrict writes to the expected note folder or `.md` suffix.
- `modules/ask/ask_api.py` validates the browser's Supabase access token and email verification, then reads only that user's Vault rows using the same token and public anon key; RLS remains the database authorization boundary. The local Python server still binds to loopback. `MERIDIAN_LLM_KEY` stays server-side. Ask is unavailable on static deployment because no hosted Ask function exists.
- `modules/.env.example` contains blank placeholders only; no actual secret value was inspected or copied.

## Feature inventory

“Working” means the current code path is implemented, not that it was independently exercised in a browser during this audit. Features requiring a backend, local media or external credentials are qualified accordingly.

| Area | Status | Evidence and limitation |
|---|---|---|
| Application shell, navigation, responsive layout, light/dark theme | **Partially working** | `index.html`, `assets/css/{tokens,base,chrome,screens}.css`, `assets/js/{chrome,router}.js`; screen shell and theme are present. Theme/rail preference keys are not account-scoped. No visual regression suite exists. |
| Authentication, email verification, password login/recovery, logout | **Not implemented** | No auth module, auth forms, Supabase config, or auth routes. `assets/js/data.js` hard-codes `USER`; sidebar account entry is decorative. |
| Supabase integration and UUID identity | **Not implemented** | No Supabase client, migration, schema, auth callback, or account-level row ownership. |
| Per-user persistence and cross-device sync | **Broken for hosted multi-user use** | `assets/js/store.js` uses one `sm-state-v1` key per origin. `server.py` uses one `study-data.json`. Neither has account partitioning. |
| Video progress and playback | **Partially working** | `assets/js/store.js`, `assets/js/screens/queue.js`, `overview.js`; progress tracking is implemented, but actual media is local `/media/` or a selected local folder. Static generated metadata is shared and may point to unavailable files. |
| Private cloud video storage | **Not implemented** | No Supabase Storage bucket, object metadata, private path policy, upload flow, or signed playback URL. |
| Study queue and roadmap coverage | **Partially working** | `assets/js/screens/queue.js`, `roadmaps.js`, `store.js`; generated data and progress rendering exist. Roadmaps’ New/Rename/Move/Delete/Sync controls are display-only and topics are not data-bound to videos. |
| Planner and tasks | **Partially working** | `assets/js/screens/planner.js`; add/toggle/delete/suggestions use persisted tasks, but the queue schedule and default dates are generated/demo data. |
| Focus timer and session history | **Partially working** | `assets/js/screens/focus.js`; timer/session logging exists. Runtime timer configuration is in module memory; focus guard depends on `/api/focus-guard` and Windows. |
| Legacy Notes | **Partially working** | `assets/js/screens/notes.js`; personal notes persist in the account state. The old shared demo-note seed is no longer copied into new accounts; note editing/search still need a browser feature pass. |
| Markdown Vault | **Partially working** | `assets/js/modules/vault/{notes-vault,vault-client}.js` and `modules/vault/{vault,vault_api}.py`; local browser and local filesystem modes exist. Browser mode uses a single origin key; Python mode uses a shared filesystem vault. |
| Revision cards and review scheduling | **Partially working** | `assets/js/screens/revision.js`, `store.js`; cards and history are persisted locally. Generated seed deck is shared; no account boundary exists. |
| Board / table / CSV | **Partially working** | `assets/js/modules/board/board.js`; view/filter/drag actions reuse queue state. There is no backend mode or per-account persistence. |
| Ask, flashcards and guide generation | **Partially working locally; not available on static hosting** | `assets/js/modules/ask/ask-screen.js`, `modules/ask/ask_api.py`, `modules/ask/ask.py`; local API validates the signed-in user and searches their Supabase Vault rows. Needs the loopback Python server and private notes/lessons. A separate account setting defaults to local-only mode and bypasses provider calls; AI-assisted mode requires server-side `MERIDIAN_LLM_KEY`. No hosted authenticated API exists. |
| Analytics and activity heatmap | **Partially working** | `assets/js/screens/analytics.js`, `store.js`; derives metrics from account logs. Six-week trend and 84-day heatmap now roll with the local current date; broader analytics have not been behaviorally tested. |
| Calendar | **Partially working** | `assets/js/screens/calendar.js`; date/task interactions exist, but assignments derive from generated fixed video dates and static data. Visual design was not modified by this audit. |
| Reports and exports | **Partially working** | `assets/js/screens/reports.js`; now accurately reports daily playback totals, date ranges and rolling seven-day activity, with CSV/print. Session-detail, coverage-audit and migration-log modes are not advertised because their data sources do not exist. |
| Settings and backup | **Partially working** | `assets/js/screens/settings.js`; completion threshold, playback rate, focus-distraction tracking, local-only-by-default AI spending mode and temporary local-folder selection are wired. Misleading directory/backup/advanced controls were removed; a cloud account export/backup workflow does not exist. |
| Python media scanner and generated data | **Working with local prerequisites** | `scan_videos.py`, `generate_study_bank.py`, `generate_subtitles.py`; scanner depends on a local media root and writes generated JS. No real media scan was run in this audit. |
| Cloudflare/Vercel deployment | **Cannot be verified** | `vercel.json` has static headers only; no account/project deployment configuration or credentials. README provides instructions, not proof of a deployment from this repository. |

## Security and isolation findings before implementation

1. **No account boundary:** all browser users on an origin share `sm-state-v1` and `meridian-vault-v1`. The loopback server and vault files are also shared among local browser profiles/users.
2. **Unauthenticated local APIs:** `/api/state`, vault mutations, backup, rescan, and focus guard lack authentication. Their current intended exposure is loopback-only. Do not deploy `server.py` as a public service.
3. **No persistence-layer ownership controls:** no SQL RLS policies or Storage object policies exist.
4. **No auth gate:** all app routes load data on boot, without waiting for a verified identity.
5. **Account identity is mocked:** the sidebar renders `USER` from `data.js`; it does not reflect an authenticated UUID/email or sign out.
6. **Legacy migration risk:** blindly reading `/api/state` or importing the shared local server file into a user account could associate another person's data. A cloud migration must not read the shared server source and must never replace a populated cloud row with a default/empty client state.
7. **Vault write scope:** `vault.py` prevents traversal outside the vault root but accepts a resolved in-root path for overwrite, without constraining note type/directory. This matters for the local server, not a cloud row protected by Supabase RLS.
8. **Service-side configuration unavailable:** no Supabase project, email OTP template, redirect allow-list, Storage dashboard configuration, or production secrets were available to validate.

## Audit execution limits

This is a source and configuration audit, not a production penetration test, email-delivery test, cross-account test, browser accessibility assessment, local media integration test, or deployment inspection. No user passwords, OTPs, API keys, or service credentials were requested or used.

## Consolidated findings and disposition

The following items were confirmed by source inspection. “Reproducible” means the source behavior is deterministic; it does not imply a live Supabase account or production deployment was available. Calendar code and styling were not changed.

| ID | Severity | Category | Evidence and observed problem | Expected behaviour / correction | Reproducible | Dependencies and risk |
|---|---|---|---|---|---|---|
| M-01 | Critical (baseline) | Authentication | At baseline, `assets/js/app.js` booted the router without an identity check and `assets/js/data.js` exported a fixed `USER`. | Gate every route behind verified Supabase identity; show the authenticated email in the account control. Implemented in `assets/js/app.js`, `assets/js/auth.js`, and `assets/js/chrome.js`. | Yes, from baseline source. | Frontend gate alone is not authorization; database/storage policies must be applied and verified. |
| M-02 | Critical (baseline) | Workspace isolation | At baseline, `assets/js/store.js` used the origin-wide `sm-state-v1` cache and `/api/state`; `server.py` used shared `study-data.json`. | Use a per-UUID cache and RLS-owned `user_state` rows; never load the local shared API for cloud accounts. Implemented in `assets/js/store.js` and `supabase/migrations/202612090001_private_workspace.sql`. | Yes, from baseline source. | Live two-account behavior remains untested. |
| M-03 | High (baseline) | Vault isolation | At baseline, `assets/js/modules/vault/vault-client.js` used origin-wide `meridian-vault-v1` when Python was unavailable. | Use UUID-owned Vault rows with RLS. Implemented in `assets/js/modules/vault/vault-cloud.js` and the migration. Legacy values are preserved but never auto-imported because ownership cannot be established. | Yes, from baseline source. | Old notes remain in browser storage and require an owner-verified recovery process before any migration. |
| M-04 | High | Database and Storage authorization | No RLS, owner schema, or private bucket policies existed at baseline. The migration defines verified-user policies for state, notes, metadata and `meridian-videos`. | **User reports the migration was applied.** SQL Editor output shows RLS and owner policies; anonymous REST requests were denied. | Configuration presence and anonymous denial are verified; authenticated owner enforcement is not. | Run authenticated two-account checks. Existing policies on other buckets target `meridian-media`; inspect any additional broad policies before production. |
| M-05 | High (baseline) | Private media | Baseline video paths were local `/media/` or a selected folder, with no private cloud objects. | Add private uploads, owner-scoped metadata, signed reads, and ownership checks. Implemented in `assets/js/video-storage.js` and Settings; playback/resource links now resolve through configured local media or signed private URLs. | Source paths are reproducible; no real media upload/playback was run. | Supabase bucket and Storage policies are unverified; browser limits and provider upload behavior need real testing. |
| M-06 | High | Unscoped legacy migration | Global legacy browser state and notes contain no authenticated owner mapping; importing them during first login could put another user's data in a new account. | Leave both legacy keys untouched and never import them automatically. Implemented by removing legacy reads/imports from the authenticated boot path. | Yes, by source inspection. | Legacy-to-account migration is intentionally unavailable until ownership can be established. |
| M-07 | Medium | Local API trust boundary | `server.py` and `modules/vault/vault_api.py` do not authenticate callers; current server binds to `127.0.0.1`. | Keep these as local development tools and never expose them as a public multi-user API. The cloud client does not use `/api/state` or the shared Vault API. | Yes, from source. | If bound to a public interface or reverse-proxied, callers can access/modify shared local data. |
| M-08 | Medium | Ask data boundary | At baseline, Ask read the shared filesystem Vault without an authenticated identity. | **Partially addressed locally:** `modules/ask/ask_api.py` validates the Supabase bearer token, requires a verified email, and reads notes via the user's RLS-scoped access token; `ask.py` builds an isolated per-request index. | Yes, by source inspection and focused unit tests. | Authenticated local API has not been tested against live Supabase accounts. Static hosting still has no Ask backend; never expose `server.py` publicly. |
| M-09 | Medium | Settings and backup | Baseline Settings presented several local-server controls as if they were account-wide. The Backup action targeted `/api/backup`, not the authenticated account's Supabase row. | Do not let a cloud account invoke the shared local backup. The misleading backup button was replaced with a cloud-sync explanation. | Yes, by source inspection. | No account export/backup restore workflow exists; other legacy Settings controls still need functional review. |
| M-10 | Medium | Resource links | The baseline queue emitted local media URLs directly; on a static host those paths were unavailable and did not represent private cloud objects. | Resolve local folder media or signed account-owned storage URLs on demand. Updated in `assets/js/screens/queue.js` and `assets/js/store.js`. | Source behavior is reproducible. | Real browser playback, signed URL expiry and large-file seeking were not tested. |
| M-11 | Medium | Demo and shared curriculum data | `assets/js/data.js` and generated modules contain repository-level curriculum/video metadata and seed decks; the legacy Notes view also copied demo notes into new account state. | **Partially addressed:** new account Notes no longer import shared demo notes; keep syllabus content shared while personal progress, notes, settings, uploads and cloud state remain owner-scoped. | Source check and fixed-state Node test for empty new notes. | Shared curriculum and the starter revision deck remain available by design; syllabus metadata is not a private upload. |
| M-12 | Medium | Settings feature completeness | At baseline, directory/backup/advanced controls implied functionality without handlers. | **Addressed in the current pass:** removed unsupported controls; Settings now exposes persisted completion threshold/playback rate/focus tracking, a local-only-by-default AI spending mode, and clearly labeled temporary local-folder access. Cloud backup/export remains unimplemented and is not presented as available. | Yes, by control/handler comparison and syntax checks; local-only Ask behavior has a focused unit test. | Local process blocking still depends on the loopback Python server; no cloud backup/export is available. |
| M-13 | Low | Navigation registration | `assets/js/data.js` navigation IDs were compared against `assets/js/router.js`; Board, Vault and Ask are registered, as are the primary screens. No missing route was found in this comparison. | Keep navigation and lazy route table aligned. | Yes, by source inspection. | Route registration does not verify each screen's runtime behavior. |
| M-14 | Low | Calendar date/data behavior | `assets/js/screens/calendar.js` derives entries from the shared static video schedule and planner tasks. The design is approved and was not edited. | Validate date/timezone edge cases separately without altering appearance; request approval before any functional fix that requires a visual change. | Not behaviorally tested. | No live browser/timezone test was available. |
| M-15 | Medium | Authentication configuration | At baseline, public Supabase values were blank. The user later configured the project URL/public key; a read-only Auth settings check confirmed email sign-in and confirmation requirement. | **Configuration present.** OTP email delivery, redirect allow-list and real signup/login/recovery flows still require owner-controlled tests. | Auth settings endpoint returned HTTP 200; no email was delivered or verified. | SMTP delivery and password recovery remain unverified; see deployment guide. |
| M-16 | Medium | Report accuracy | `assets/js/screens/reports.js` previously showed one session per day, offered report types that did not change the report, and used a fixed future date range. | **Addressed:** default range is rolling and local-date-based; removed unsupported report types and invented session counts; daily playback and seven-day activity are now represented truthfully. | Source-level and syntax checks; no browser interaction test. | The underlying store keeps daily totals, not individual playback sessions, so session-detail reporting remains unavailable. |
| M-17 | Medium | Analytics date window | `assets/js/store.js` originally anchored the six-week trend and 84-day heatmap to `START_DATE`, so the charts stopped representing recent activity as time passed. | **Addressed:** both windows now follow the local current date; explanatory text in `assets/js/screens/analytics.js` reflects the rolling trend. | Verified with a fixed-date Node behavior test. | Calendar and planner date behavior remains separately unverified; Calendar presentation is locked and unchanged. |

## Post-implementation status

Authentication screens and account-scoped code are present, including signup, signup OTP, password login, unverified handling/resend, password recovery/reset, and sign-out. State, Vault notes and private video metadata use UUID filters plus SQL RLS policies. New accounts do not import ambiguous origin-wide data or shared demo Notes; the old keys are left untouched. Ask's local API now queries the authenticated user's Vault rows and does not use the shared filesystem Vault for account requests; it remains unavailable on static hosting. Settings exposes implemented cloud preferences and separate AI spending controls defaulted to local-only mode. Reports no longer claim nonexistent playback-session counts or unsupported report modes; analytics windows now roll with the local date. The queue's file controls resolve through user-selected local media or private signed media.

The intended Supabase URL/public key are configured, and the user reports applying the migration; anonymous table requests are denied and SQL Editor output shows RLS policies and the private video bucket. This is not a claim that OTP delivery, authenticated owner access, two-account isolation, uploads, or deployment work. Those behavioral checks remain not run in `MERIDIAN_TEST_REPORT.md`.
