-- Prime Digital Services: customer orders and moderated reviews.
-- Apply this migration in the connected Supabase project's SQL Editor.
-- Customer records are scoped to auth.uid(); only allowlisted admins can
-- inspect all orders/reviews or change moderation/order status.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  service text not null,
  details text not null,
  needed_by text,
  base_price numeric(10,2) not null check (base_price >= 0),
  discount numeric(10,2) not null default 0 check (discount >= 0),
  total numeric(10,2) not null check (total >= 0),
  status text not null default 'नया ऑर्डर',
  created_at timestamptz not null default now(),
  constraint orders_total_nonnegative check (total = base_price - discount)
);

create index if not exists orders_user_created_idx
  on public.orders(user_id, created_at desc);

alter table public.orders enable row level security;
revoke all on public.orders from public;
grant select, insert on public.orders to authenticated;
grant update on public.orders to authenticated;

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_pds_admin());

drop policy if exists "Customers create own orders" on public.orders;
create policy "Customers create own orders"
  on public.orders for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'नया ऑर्डर'
    and discount = 0
    and total = base_price
  );

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders"
  on public.orders for update to authenticated
  using (public.is_pds_admin())
  with check (public.is_pds_admin());

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text,
  order_code text,
  rating smallint not null check (rating between 1 and 5),
  service text,
  review_text text not null,
  consent boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists reviews_status_created_idx
  on public.reviews(status, created_at desc);

alter table public.reviews enable row level security;
revoke all on public.reviews from public;
grant select, insert, update on public.reviews to authenticated;
grant select on public.reviews to anon;

drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews"
  on public.reviews for select to anon, authenticated
  using (status = 'approved');

drop policy if exists "Customers read own reviews" on public.reviews;
create policy "Customers read own reviews"
  on public.reviews for select to authenticated
  using (user_id = (select auth.uid()) or public.is_pds_admin());

drop policy if exists "Customers submit own pending reviews" on public.reviews;
create policy "Customers submit own pending reviews"
  on public.reviews for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and consent is true
    and status = 'pending'
  );

drop policy if exists "Admins moderate reviews" on public.reviews;
create policy "Admins moderate reviews"
  on public.reviews for update to authenticated
  using (public.is_pds_admin())
  with check (public.is_pds_admin());

comment on table public.orders is
  'Customer orders. Customers can read only their own rows; allowlisted admins can read and update all.';
comment on table public.reviews is
  'Customer-submitted reviews. Public users can read approved reviews only; allowlisted admins moderate.';
