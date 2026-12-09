# Meridian security audit

**Scope:** authentication gate, per-account persistence, Vault data, private video storage, Ask integration, and the local Python API boundary in `Jayasurya-m-067/meridian`. Calendar presentation files were not changed. No production service or database was modified.

## Result

The security review of the implemented changes found **no confirmed exploitable vulnerability in the reviewed browser/auth/schema changes**. This is a source review, not a penetration test or evidence of live Supabase enforcement.

## Controls present in source

- `assets/js/app.js` keeps the router stopped and deactivates workspace state until Supabase confirms the current user's email and UUID.
- `assets/js/store.js` reads and writes `user_state` for the verified UUID, scopes browser cache by UUID, fences account changes with a generation counter, and does not read shared `/api/state`.
- `assets/js/modules/vault/vault-cloud.js` scopes Vault operations to the verified UUID. The SQL migration enables RLS and limits table grants/policies to verified owners.
- `assets/js/video-storage.js` scopes metadata operations to the verified UUID and stores objects under a UUID prefix. SQL policies limit private bucket object operations to the owner prefix.
- `modules/ask/ask_api.py` requires a Supabase bearer token, validates it with Auth, requires confirmed email, and reads only the verified UUID's Vault rows using that token. Ask builds a per-request index rather than sharing a global account cache. The existing filesystem retrieval path is not used by authenticated API requests.
- Settings exposes a separate account-persisted Ask mode that defaults to `local`; the API only calls the model when the signed-in account selects `ai`. Local-only mode bypasses the provider call even if a key is configured.
- `assets/js/supabase-config.js` contains the user-provided public URL and publishable key; no service-role key is used in the browser.
- Unscoped legacy browser state is left untouched, not assigned to a newly authenticated account.

## Security-critical unverified assumptions and limits

1. **Live verification is partial.** A read-only Auth settings request returned HTTP 200 with email enabled and confirmation required. REST requests to all three workspace tables returned 401/42501 (permission denied to anon), confirming anonymous access is blocked. User-provided SQL Editor output shows RLS enabled and the expected owner-only policies; cross-account enforcement is not yet demonstrated.
2. **Storage configuration is present.** User-provided SQL Editor output shows `meridian-videos` exists, is private, and has owner-scoped read/upload/update/delete policies. Authenticated upload and cross-account download behavior remain untested.
3. **Other Storage policies remain a consideration.** The displayed existing `meridian-media` policies explicitly target a different bucket and do not match `meridian-videos`. Review any additional broad policies before relying on isolation.
4. **Other Python APIs remain unauthenticated.** `/api/state`, Vault filesystem mutations, backup, rescan, and focus guard still rely on `server.py` binding to `127.0.0.1`. The Ask routes now require bearer auth, but this does not make the entire server safe for public exposure.
5. **Ask hosting and provider limits remain.** Ask is unavailable on static hosting without a hosted authenticated backend. In the account's AI-assisted mode, retrieved private note excerpts are sent from the Python process to the configured OpenAI-compatible provider. Local-only is the default and avoids those calls. The key must remain server-side; provider privacy/retention settings were not reviewed.
6. **Legacy data ownership is unknown.** Old `sm-state-v1` and `meridian-vault-v1` data is not imported. It remains in browser storage, but no verified account-mapping/recovery workflow exists.
7. **Account separation is not proven.** No real two-account test was run. Authenticated owner behavior requires testing as two distinct verified users.
8. **Client-provided fields are not trusted.** Client-side UUID filters improve correctness but are not the security boundary; SQL RLS policies are required. The browser must use only the public anon/publishable key.
9. **No deployment review was performed.** No Cloudflare/Vercel project or production origin was inspected or changed.

## Required pre-production checks

- Apply `supabase/migrations/202612090001_private_workspace.sql` to the intended project and inspect grants, RLS policies, and the bucket's public flag.
- Audit all existing policies on `storage.objects` and relevant tables for permissive access.
- Configure email OTP template, SMTP/provider, Site URL and redirect allow-list.
- Verify anonymous and unverified users cannot read/write state, notes, metadata, or video objects.
- Test two verified accounts against state, Vault, video metadata, object upload/download/delete, logout and return login.
- Confirm public deployment never exposes the local Python API and never contains a service-role key.
