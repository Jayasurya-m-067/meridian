# Meridian security audit

**Scope:** authentication gate, per-account persistence, Vault data, private video storage, Ask integration, and the local Python API boundary in `Jayasurya-m-067/meridian`. Calendar presentation files were not changed. No production service or database was modified.

## Result

The security review of the implemented changes found **no confirmed exploitable vulnerability in the reviewed browser/auth/schema changes**. This is a source review, not a penetration test or evidence of live Supabase enforcement.

## Controls present in source

- `assets/js/app.js` keeps the router stopped and deactivates workspace state until Supabase confirms the current user's email and UUID.
- `assets/js/store.js` reads and writes `user_state` for the verified UUID, scopes browser cache by UUID, fences account changes with a generation counter, and does not read shared `/api/state`.
- `assets/js/modules/vault/vault-cloud.js` scopes Vault operations to the verified UUID. The SQL migration enables RLS and limits table grants/policies to verified owners.
- `assets/js/video-storage.js` scopes metadata operations to the verified UUID and stores objects under a UUID prefix. SQL policies limit private bucket object operations to the owner prefix.
- `assets/js/modules/ask/ask-screen.js` does not send account prompts to the existing shared-filesystem Ask API.
- `assets/js/supabase-config.js` contains the user-provided public URL and publishable key; no service-role key is used in the browser.
- Unscoped legacy browser state is left untouched, not assigned to a newly authenticated account.

## Security-critical unverified assumptions and limits

1. **Live verification is partial.** A read-only Auth settings request returned HTTP 200 with email enabled and confirmation required. REST requests to all three workspace tables returned 401/42501 (permission denied to anon), which confirms anonymous access is blocked but does not prove authenticated owner policies work.
2. **Storage bucket/policies remain unverified.** Anonymous bucket lookup reports `NoSuchBucket`, while object listing returns an empty result; public-key responses do not establish whether the private bucket and its policies are correctly configured. Inspect the bucket and policies through the project dashboard.
3. **Existing Storage policies may be permissive.** The migration creates owner policies for `meridian-videos` but cannot prove that the target project's other `storage.objects` policies do not grant broader access. Review all existing policies and remove any that conflict before relying on isolation.
4. **Python APIs are unauthenticated.** `server.py` and `modules/vault/vault_api.py` rely on `server.py` binding to `127.0.0.1`. Never expose this server or proxy it publicly without adding authentication and owner-scoped storage.
5. **Legacy data ownership is unknown.** Old `sm-state-v1` and `meridian-vault-v1` data is not imported. It remains in browser storage, but no verified account-mapping/recovery workflow exists.
6. **Account separation is not proven.** No real two-account test was run. Authenticated owner behavior requires testing as two distinct verified users.
7. **Client-provided fields are not trusted.** Client-side UUID filters improve correctness but are not the security boundary; SQL RLS policies are required. The browser must use only the public anon/publishable key.
8. **No deployment review was performed.** No Cloudflare/Vercel project or production origin was inspected or changed.

## Required pre-production checks

- Apply `supabase/migrations/202612090001_private_workspace.sql` to the intended project and inspect grants, RLS policies, and the bucket's public flag.
- Audit all existing policies on `storage.objects` and relevant tables for permissive access.
- Configure email OTP template, SMTP/provider, Site URL and redirect allow-list.
- Verify anonymous and unverified users cannot read/write state, notes, metadata, or video objects.
- Test two verified accounts against state, Vault, video metadata, object upload/download/delete, logout and return login.
- Confirm public deployment never exposes the local Python API and never contains a service-role key.
