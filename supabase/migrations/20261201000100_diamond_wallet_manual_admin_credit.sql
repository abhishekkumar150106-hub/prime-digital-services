-- Prime Digital Services: secure manual Diamond wallet credits.
-- Apply this migration in the Supabase SQL Editor before enabling the admin UI.
-- Admins are allowlisted in public.admin_users; never expose a service-role key in the browser.

create table if not exists public.diamond_wallets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.diamond_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  admin_user_id uuid references auth.users (id) on delete set null,
  amount bigint not null check (amount <> 0),
  balance_after bigint not null check (balance_after >= 0),
  transaction_type text not null check (transaction_type in ('admin_credit')),
  note text,
  request_id uuid not null unique,
  created_at timestamptz not null default now()
);

alter table public.diamond_wallets enable row level security;
alter table public.diamond_transactions enable row level security;

revoke all on table public.diamond_wallets from anon, authenticated;
revoke all on table public.diamond_transactions from anon, authenticated;

create policy "Customers can read their own diamond wallet"
on public.diamond_wallets for select to authenticated
using (user_id = (select auth.uid()));

create policy "Customers can read their own diamond transactions"
on public.diamond_transactions for select to authenticated
using (user_id = (select auth.uid()));

grant select on public.diamond_wallets to authenticated;
grant select on public.diamond_transactions to authenticated;

create or replace function public.pds_admin_credit_diamonds(
  p_user_id uuid,
  p_amount bigint,
  p_note text,
  p_request_id uuid
)
returns table (
  credited_user_id uuid,
  credited_amount bigint,
  new_balance bigint,
  transaction_id uuid
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_balance bigint;
  v_transaction_id uuid;
  v_admin_id uuid := auth.uid();
begin
  if v_admin_id is null or not public.is_pds_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if p_user_id is null or p_amount is null or p_amount < 1 or p_amount > 100000 then
    raise exception 'invalid user or diamond amount' using errcode = '22023';
  end if;

  if p_request_id is null then
    raise exception 'request id is required' using errcode = '22023';
  end if;

  -- A repeated request ID returns the original result without crediting twice.
  select t.id, t.balance_after
    into v_transaction_id, v_balance
    from public.diamond_transactions as t
   where t.request_id = p_request_id;

  if found then
    if not exists (
      select 1 from public.diamond_transactions as t
       where t.request_id = p_request_id
         and t.user_id = p_user_id
         and t.amount = p_amount
         and t.admin_user_id = v_admin_id
    ) then
      raise exception 'request id already used for a different credit' using errcode = '23505';
    end if;
    return query select p_user_id, p_amount, v_balance, v_transaction_id;
    return;
  end if;

  if not exists (select 1 from auth.users as u where u.id = p_user_id) then
    raise exception 'customer account not found' using errcode = 'P0002';
  end if;

  insert into public.diamond_wallets (user_id, balance)
  values (p_user_id, 0)
  on conflict (user_id) do nothing;

  update public.diamond_wallets as w
     set balance = w.balance + p_amount,
         updated_at = now()
   where w.user_id = p_user_id
   returning w.balance into v_balance;

  insert into public.diamond_transactions
    (user_id, admin_user_id, amount, balance_after, transaction_type, note, request_id)
  values
    (p_user_id, v_admin_id, p_amount, v_balance, 'admin_credit',
     left(coalesce(p_note, ''), 240), p_request_id)
  returning id into v_transaction_id;

  return query select p_user_id, p_amount, v_balance, v_transaction_id;
end;
$$;

revoke all on function public.pds_admin_credit_diamonds(uuid, bigint, text, uuid) from public, anon;
grant execute on function public.pds_admin_credit_diamonds(uuid, bigint, text, uuid) to authenticated;

comment on table public.diamond_wallets is
  'Diamond balance for each Prime Digital Services customer. Customers may read only their own wallet.';
comment on table public.diamond_transactions is
  'Immutable audit ledger for Diamond credits. Customers may read only their own entries.';
comment on function public.pds_admin_credit_diamonds(uuid, bigint, text, uuid) is
  'Atomically credits Diamonds to a customer account for an allowlisted PDS admin; request_id prevents duplicate credits.';
