-- Eili Herbs wholesale schema.
-- Run this in the Supabase SQL editor. Do not put the service-role key in the website.
-- In Authentication settings, turn off public sign-ups. Buyers are created by hand,
-- then inserted into public.merchants with approved = true.
-- Prices below are placeholders. Set figures_are_placeholder to false only after
-- the company publishes a real price list.

create sequence if not exists public.order_ref_seq;

create table if not exists public.merchants (
  id uuid primary key references auth.users (id) on delete cascade,
  company_name text not null,
  vat_id text,
  country text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  latin_name text not null,
  price_per_kg numeric(12, 2) not null check (price_per_kg >= 0),
  moq_kg integer not null check (moq_kg > 0),
  increment_kg integer not null check (increment_kg > 0),
  forms text[] not null,
  packaging_kg integer[] not null,
  stock_status text not null check (stock_status in ('available', 'limited', 'seasonal')),
  figures_are_placeholder boolean not null default true,
  active boolean not null default true
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  merchant_id uuid not null references public.merchants (id),
  status text not null default 'submitted',
  total_weight_kg numeric(12, 2) not null,
  subtotal_eur numeric(12, 2) not null,
  delivery_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id),
  form text not null,
  quantity_kg numeric(12, 2) not null,
  unit_price_eur numeric(12, 2) not null,
  line_total_eur numeric(12, 2) not null
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  vat_id text,
  country text not null,
  email text not null,
  herbs text[] not null,
  volume_kg numeric(12, 2),
  request_samples boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.account_requests (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  vat_id text,
  country text not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.merchants enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inquiries enable row level security;
alter table public.account_requests enable row level security;

drop policy if exists merchants_select_own on public.merchants;
create policy merchants_select_own on public.merchants
  for select to authenticated
  using (id = auth.uid());

drop policy if exists products_select_authenticated on public.products;
create policy products_select_authenticated on public.products
  for select to authenticated
  using (active = true);

drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select to authenticated
  using (merchant_id = auth.uid());

drop policy if exists order_items_select_own on public.order_items;
create policy order_items_select_own on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.merchant_id = auth.uid()
    )
  );

drop policy if exists inquiries_insert on public.inquiries;
create policy inquiries_insert on public.inquiries
  for insert to anon, authenticated
  with check (
    char_length(company_name) between 2 and 200
    and char_length(country) <= 80
    and char_length(email) between 6 and 200
    and cardinality(herbs) <= 8
  );

drop policy if exists account_requests_insert on public.account_requests;
create policy account_requests_insert on public.account_requests
  for insert to anon, authenticated
  with check (
    char_length(company_name) between 2 and 200
    and char_length(contact_name) between 2 and 200
    and char_length(country) between 2 and 80
    and char_length(email) between 6 and 200
  );

-- Buyers cannot insert orders directly. Prices are read inside this function.
create or replace function public.submit_wholesale_order(
  p_items jsonb,
  p_delivery_notes text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_company text;
  v_order_id uuid;
  v_reference text;
  v_weight numeric := 0;
  v_subtotal numeric := 0;
  v_placeholder boolean := false;
  v_lines jsonb := '[]'::jsonb;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty numeric;
  v_form text;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  select company_name into v_company
  from public.merchants
  where id = v_uid and approved = true;

  if v_company is null then
    raise exception 'merchant not approved';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'quantity rejected';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity_kg')::numeric;
    v_form := v_item ->> 'form';

    select * into v_product
    from public.products
    where id = v_item ->> 'product_id' and active = true;

    if not found then
      raise exception 'unknown product';
    end if;

    if v_qty is null or v_qty < v_product.moq_kg or v_qty > 20000 or v_qty % v_product.increment_kg <> 0 then
      raise exception 'quantity step rejected';
    end if;

    if v_form is null or not (v_form = any (v_product.forms)) then
      raise exception 'form rejected';
    end if;

    if v_product.figures_are_placeholder then
      v_placeholder := true;
    end if;

    v_weight := v_weight + v_qty;
    v_subtotal := v_subtotal + (v_qty * v_product.price_per_kg);
    v_lines := v_lines || jsonb_build_array(
      jsonb_build_object(
        'product_id', v_product.id,
        'form', v_form,
        'quantity_kg', v_qty,
        'unit_price_eur', v_product.price_per_kg,
        'line_total_eur', v_qty * v_product.price_per_kg
      )
    );
  end loop;

  v_reference := 'EH-' || to_char(now() at time zone 'utc', 'YYYY') || '-' || lpad(nextval('public.order_ref_seq')::text, 6, '0');

  insert into public.orders (reference, merchant_id, total_weight_kg, subtotal_eur, delivery_notes)
  values (v_reference, v_uid, v_weight, v_subtotal, left(coalesce(p_delivery_notes, ''), 2000))
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, form, quantity_kg, unit_price_eur, line_total_eur)
  select
    v_order_id,
    line ->> 'product_id',
    line ->> 'form',
    (line ->> 'quantity_kg')::numeric,
    (line ->> 'unit_price_eur')::numeric,
    (line ->> 'line_total_eur')::numeric
  from jsonb_array_elements(v_lines) as line;

  return jsonb_build_object(
    'reference', v_reference,
    'created_at', now(),
    'total_weight_kg', v_weight,
    'subtotal_eur', v_subtotal,
    'prices_are_placeholder', v_placeholder,
    'lines', v_lines
  );
end;
$$;

revoke all on function public.submit_wholesale_order(jsonb, text) from public, anon;
grant execute on function public.submit_wholesale_order(jsonb, text) to authenticated;

insert into public.products (
  id, latin_name, price_per_kg, moq_kg, increment_kg, forms, packaging_kg, stock_status, figures_are_placeholder
) values
  ('mountain-tea', 'Sideritis scardica', 18.00, 10, 5, array['whole', 'rubbed'], array[10, 25], 'seasonal', true),
  ('oregano', 'Origanum vulgare subsp. hirtum', 9.00, 25, 5, array['rubbed', 'whole'], array[10, 25], 'available', true),
  ('thyme', 'Thymus vulgaris', 12.00, 10, 5, array['rubbed', 'whole'], array[10, 25], 'available', true),
  ('sage', 'Salvia fruticosa', 12.00, 10, 5, array['whole', 'rubbed'], array[10, 25], 'seasonal', true),
  ('linden', 'Tilia spp.', 12.00, 10, 5, array['flower-heads'], array[10, 25], 'seasonal', true),
  ('pennyroyal', 'Mentha pulegium', 12.00, 10, 5, array['rubbed', 'whole'], array[10, 25], 'seasonal', true),
  ('chamomile', 'Matricaria chamomilla', 22.00, 10, 5, array['flower-heads'], array[10, 25], 'seasonal', true)
on conflict (id) do nothing;
