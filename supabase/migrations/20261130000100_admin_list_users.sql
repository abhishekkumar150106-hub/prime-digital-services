-- Secure Admin-only customer directory for Prime Digital Services.
-- Apply this migration in the Supabase SQL Editor after the existing
-- public.is_pds_admin() function and public.admin_users setup are in place.
-- This function intentionally never returns password hashes or auth tokens.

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

comment on function public.pds_admin_list_users() is
  'Returns at most 200 customer account identifiers and activity timestamps to authenticated PDS admins only; never returns passwords or tokens.';
