create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 order_number text not null unique,
 customer_name text not null,
 customer_phone text not null,
 customer_address text,
 service text not null,
 collection_method text not null,
 preferred_date date,
 special_instructions text,
 items jsonb not null default '[]'::jsonb,
 total_items integer not null default 0 check(total_items >= 0),
 estimated_amount numeric(12,2) not null default 0 check(estimated_amount >= 0),
 status text not null default 'New' check(status in ('New','Received','Washing','Ironing','Ready for pickup','Out for delivery','Delivered','Cancelled')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.orders enable row level security;
drop policy if exists "Public can submit orders" on public.orders;
create policy "Public can submit orders" on public.orders for insert to anon, authenticated
with check (customer_name <> '' and customer_phone <> '' and total_items > 0 and jsonb_typeof(items)='array');
drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders" on public.orders for select to authenticated using (auth.uid() is not null);
drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders" on public.orders for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders" on public.orders for delete to authenticated using (auth.uid() is not null);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
