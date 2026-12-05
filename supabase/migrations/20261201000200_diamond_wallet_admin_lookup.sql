-- Admin-only wallet balance lookup for the PDS manual credit dashboard.
create or replace function public.pds_admin_get_wallet(p_user_id uuid)
returns table (user_id uuid, balance bigint, updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_pds_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if not exists (select 1 from auth.users as u where u.id = p_user_id) then
    raise exception 'customer account not found' using errcode = 'P0002';
  end if;
  return query
    select w.user_id, w.balance, w.updated_at
      from public.diamond_wallets as w
     where w.user_id = p_user_id;
  if not found then
    return query select p_user_id, 0::bigint, null::timestamptz;
  end if;
end;
$$;
revoke all on function public.pds_admin_get_wallet(uuid) from public, anon;
grant execute on function public.pds_admin_get_wallet(uuid) to authenticated;
