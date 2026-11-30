-- Prime Digital Services: secure admin directory setup.
-- Run this entire migration in Supabase SQL Editor once.
-- Then add only your own Auth user UUID to public.admin_users using SQL Editor.
-- No password hashes, access tokens, or credentials are returned.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;

create or replace function public.is_pds_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as a
    where a.user_id = auth.uid()
  );
$$;

revoke all on function public.is_pds_admin() from public;
grant execute on function public.is_pds_admin() to authenticated;

create or replace function public.pds_admin_list_users()
returns table (
  user_id uuid,
  email text,
  created_at timestamptz,
  last_sign_in_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_pds_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at
    from auth.users as u
    order by u.created_at desc
    limit 200;
end;
$$;

revoke all on function public.pds_admin_list_users() from public;
grant execute on function public.pds_admin_list_users() to authenticated;

comment on table public.admin_users is
  'Private allowlist of Prime Digital Services admin user UUIDs. Managed only by database owner.';
comment on function public.is_pds_admin() is
  'Returns true only when the authenticated user UUID is in the private admin allowlist.';
comment on function public.pds_admin_list_users() is
  'Returns at most 200 customer account identifiers and activity timestamps to authenticated PDS admins only; never returns passwords or tokens.';
