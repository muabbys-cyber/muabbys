-- =====================================================================
-- MUABBY'S COLLECTION — Ensure Authenticated Admin Can Delete Orders & Customers
-- Run once in Supabase SQL Editor if deleting orders or customers ever reports
-- "Database blocked deleting from orders / customers".
-- =====================================================================

alter table if exists public.orders enable row level security;
alter table if exists public.customers enable row level security;

drop policy if exists "Admin delete orders" on public.orders;
create policy "Admin delete orders"
  on public.orders
  for delete
  to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "Admin delete customers" on public.customers;
create policy "Admin delete customers"
  on public.customers
  for delete
  to authenticated
  using (auth.role() = 'authenticated');
