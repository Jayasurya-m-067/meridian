-- Meridian multi-user library (videos + PDFs/documents) and optional username login.
-- Run this after 202612090001_private_workspace.sql in the Supabase SQL Editor.

-- 1. Expand private storage bucket to allow both videos and study documents/PDFs
--    while keeping strict per-user folder isolation (public = false, auth.uid() folder check).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'meridian-videos',
  'meridian-videos',
  false,
  2147483648,
  array[
    'video/*',
    'application/pdf',
    'text/plain',
    'text/markdown',
    'text/csv',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/rtf',
    'application/zip',
    'application/x-zip-compressed'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 2. Extend user_videos metadata table to support both videos and study documents
alter table public.user_videos
  add column if not exists file_kind text not null default 'video'
    check (file_kind in ('video', 'document')),
  add column if not exists folder text not null default '',
  add column if not exists duration_sec integer not null default 0
    check (duration_sec >= 0);

create index if not exists user_videos_owner_kind_created
  on public.user_videos (user_id, file_kind, created_at desc);

-- Allow owners to update metadata (title, folder, duration_sec) on their own files
grant update on public.user_videos to authenticated;

-- 3. Private per-user profiles with unique username for username + password sign-in
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
revoke all on public.user_profiles from anon, authenticated;
grant select, insert, update on public.user_profiles to authenticated;

drop policy if exists "Verified users read their own profile" on public.user_profiles;
create policy "Verified users read their own profile"
  on public.user_profiles for select to authenticated
  using (user_id = (select auth.uid()) and public.meridian_is_verified_user());

drop policy if exists "Verified users insert their own profile" on public.user_profiles;
create policy "Verified users insert their own profile"
  on public.user_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and public.meridian_is_verified_user());

drop policy if exists "Verified users update their own profile" on public.user_profiles;
create policy "Verified users update their own profile"
  on public.user_profiles for update to authenticated
  using (user_id = (select auth.uid()) and public.meridian_is_verified_user())
  with check (user_id = (select auth.uid()) and public.meridian_is_verified_user());

-- 4. Secure RPC to resolve a username to its login email during signInWithPassword
--    without exposing user_profiles rows to anonymous queries.
create or replace function public.resolve_login_email(p_identifier text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  cleaned text := lower(trim(coalesce(p_identifier, '')));
  resolved text;
begin
  if cleaned = '' then
    return null;
  end if;
  if position('@' in cleaned) > 0 then
    return cleaned;
  end if;
  select u.email into resolved
  from public.user_profiles p
  join auth.users u on u.id = p.user_id
  where p.username = cleaned
  limit 1;
  return resolved;
end;
$$;

revoke all on function public.resolve_login_email(text) from public;
grant execute on function public.resolve_login_email(text) to anon, authenticated;

-- 5. Secure RPC for a verified signed-in user to claim or update their username
create or replace function public.claim_username(p_username text, p_display_name text default '')
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  cleaned text := lower(trim(coalesce(p_username, '')));
begin
  if uid is null or not public.meridian_is_verified_user() then
    raise exception 'Verified account required.';
  end if;
  if cleaned !~ '^[a-z0-9_]{3,30}$' then
    raise exception 'Username must be 3-30 lowercase letters, numbers, or underscores.';
  end if;
  insert into public.user_profiles (user_id, username, display_name)
  values (uid, cleaned, left(trim(coalesce(p_display_name, '')), 80))
  on conflict (user_id) do update
    set username = excluded.username,
        display_name = case
          when excluded.display_name <> '' then excluded.display_name
          else public.user_profiles.display_name
        end,
        updated_at = now();
  return cleaned;
end;
$$;

revoke all on function public.claim_username(text, text) from public, anon;
grant execute on function public.claim_username(text, text) to authenticated;
