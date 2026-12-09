# Meridian full audit

**Repository:** `Jayasurya-m-067/meridian`  
**Audited revision:** `96bb559` (`main` at audit time)  
**Audit date:** 2026-12-09  
**Scope:** tracked application code, local Python server and APIs, persistence, feature behavior, and deployment configuration. No production service was changed.

## Executive summary

Meridian is a no-build, static ES-module application with an optional loopback-only Python server. The current repository has no authentication, Supabase SDK/configuration, database migration, or user identity boundary. In browser mode, the application writes shared origin-wide keys to `localStorage`; in Python mode, state and Markdown notes are shared files. The hosted static deployment has no `/api/state` backend, so it falls back to browser-local state rather than account-based persistence.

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
- `modules/ask/ask_api.py` and `modules/ask/ask.py` expose local retrieval/generation routes. The model key is read by the Python process and not intentionally returned to the browser. Ask is not available on a static deployment because those routes require the Python process and local vault.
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
| Legacy Notes | **Partially working** | `assets/js/screens/notes.js`; notes and revision changes are in the single store object. Content seeds in `assets/js/data.js` include illustrative/demo material. |
| Markdown Vault | **Partially working** | `assets/js/modules/vault/{notes-vault,vault-client}.js` and `modules/vault/{vault,vault_api}.py`; local browser and local filesystem modes exist. Browser mode uses a single origin key; Python mode uses a shared filesystem vault. |
| Revision cards and review scheduling | **Partially working** | `assets/js/screens/revision.js`, `store.js`; cards and history are persisted locally. Generated seed deck is shared; no account boundary exists. |
| Board / table / CSV | **Partially working** | `assets/js/modules/board/board.js`; view/filter/drag actions reuse queue state. There is no backend mode or per-account persistence. |
| Ask, flashcards and guide generation | **Demo-only on static hosting; partially working locally** | `assets/js/modules/ask/ask-screen.js`, `modules/ask/ask_api.py`, `modules/ask/ask.py`; needs Python server, Markdown corpus/transcripts and model key. The server falls back to extractive output if no key is set. No hosted authenticated API exists. |
| Analytics and activity heatmap | **Partially working** | `assets/js/screens/analytics.js`, `store.js`; derives metrics from state, but static curriculum and `START_DATE` are fixed. |
| Calendar | **Partially working** | `assets/js/screens/calendar.js`; date/task interactions exist, but assignments derive from generated fixed video dates and static data. Visual design was not modified by this audit. |
| Reports and exports | **Partially working** | `assets/js/screens/reports.js`; CSV/print path exists, but report types are not differentiated and row session counts are fixed at `1`. |
| Settings and backup | **Partially working** | `assets/js/screens/settings.js`; threshold/switches/playback preferences persist. Directory controls, some advanced controls and displayed data-location claims are not fully wired; backup/rescan require the local server. |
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

This is a source and configuration audit, not a production penetration test, email-delivery test, cross-account test, browser accessibility assessment, local media integration test, or deployment inspection. No user passwords, OTPs, API keys, or service credentials were requested or used. The required implementation and test documents describe the actual state after code changes; this file records baseline evidence and will be updated with final findings.
