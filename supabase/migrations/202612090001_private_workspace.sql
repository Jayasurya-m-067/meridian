-- Meridian per-user workspace and private video storage.
-- Apply with Supabase CLI or the SQL editor before enabling the browser config.

create or replace function public.meridian_is_verified_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users as u
    where u.id = (select auth.uid())
      and u.confirmed_at is not null
  );
$$;

revoke all on function public.meridian_is_verified_user() from public, anon;
grant execute on function public.meridian_is_verified_user() to authenticated;

create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;
revoke all on public.user_state from anon, authenticated;
grant select, insert, update on public.user_state to authenticated;

drop policy if exists "Verified users read their own state" on public.user_state;
create policy "Verified users read their own state"
  on public.user_state for select to authenticated
  using (user_id = (select auth.uid()) and public.meridian_is_verified_user());

drop policy if exists "Verified users create their own state" on public.user_state;
create policy "Verified users create their own state"
  on public.user_state for insert to authenticated
  with check (user_id = (select auth.uid()) and public.meridian_is_verified_user());

drop policy if exists "Verified users update their own state" on public.user_state;
create policy "Verified users update their own state"
  on public.user_state for update to authenticated
  using (user_id = (select auth.uid()) and public.meridian_is_verified_user())
  with check (user_id = (select auth.uid()) and public.meridian_is_verified_user());

create table if not exists public.user_vault_notes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  path text not null,
  title text not null,
  body text not null default '',
  tags text[] not null default '{}',
  lesson text not null default '',
  kind text not null check (kind in ('notes', 'lessons', 'daily')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, path),
  check (path !~ '(^/|(^|/)\.\.(/|$))')
);

alter table public.user_vault_notes enable row level security;
revoke all on public.user_vault_notes from anon, authenticated;
grant select, insert, update, delete on public.user_vault_notes to authenticated;

drop policy if exists "Verified users manage their own vault notes" on public.user_vault_notes;
create policy "Verified users manage their own vault notes"
  on public.user_vault_notes for all to authenticated
  using (user_id = (select auth.uid()) and public.meridian_is_verified_user())
  with check (user_id = (select auth.uid()) and public.meridian_is_verified_user());

create index if not exists user_vault_notes_owner_kind_updated
  on public.user_vault_notes (user_id, kind, updated_at desc);

create table if not exists public.user_videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  title text not null,
  rel_path text,
  content_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now(),
  check (object_path like user_id::text || '/%'),
  check (rel_path is null or rel_path !~ '(^/|(^|/)\.\.(/|$))')
);

alter table public.user_videos enable row level security;
revoke all on public.user_videos from anon, authenticated;
grant select, insert, delete on public.user_videos to authenticated;

drop policy if exists "Verified users manage their own video metadata" on public.user_videos;
create policy "Verified users manage their own video metadata"
  on public.user_videos for all to authenticated
  using (user_id = (select auth.uid()) and public.meridian_is_verified_user())
  with check (
    user_id = (select auth.uid())
    and object_path like (select auth.uid())::text || '/%'
    and public.meridian_is_verified_user()
  );

create unique index if not exists user_videos_owner_rel_path
  on public.user_videos (user_id, rel_path)
  where rel_path is not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meridian-videos', 'meridian-videos', false, 2147483648, array['video/*'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Verified users read their own video objects" on storage.objects;
create policy "Verified users read their own video objects"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'meridian-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.meridian_is_verified_user()
  );

drop policy if exists "Verified users upload their own video objects" on storage.objects;
create policy "Verified users upload their own video objects"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'meridian-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.meridian_is_verified_user()
  );

drop policy if exists "Verified users update their own video objects" on storage.objects;
create policy "Verified users update their own video objects"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'meridian-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.meridian_is_verified_user()
  )
  with check (
    bucket_id = 'meridian-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.meridian_is_verified_user()
  );

drop policy if exists "Verified users delete their own video objects" on storage.objects;
create policy "Verified users delete their own video objects"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'meridian-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.meridian_is_verified_user()
  );
