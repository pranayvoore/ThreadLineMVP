-- ─────────────────────────────────────────────────────────────
-- Threadline — Supabase Schema Migration
-- Run in Supabase SQL Editor or via Supabase CLI
-- ─────────────────────────────────────────────────────────────

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Product status enum ──────────────────────────────────────
create type product_status as enum ('active', 'out_of_stock', 'archived');

-- ── Products table ───────────────────────────────────────────
create table if not exists products (
  id          uuid primary key default uuid_generate_v4(),
  slug        text not null unique,
  name        text not null,
  description text,
  price       numeric(10, 2) not null check (price > 0),
  stock       integer not null default 0 check (stock >= 0),
  sizes       text[] not null default '{}',
  category    text not null,
  images      text[] not null default '{}',
  status      product_status not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Indexes ───────────────────────────────────────────────────
create index if not exists idx_products_status     on products (status);
create index if not exists idx_products_category   on products (category);
create index if not exists idx_products_created_at on products (created_at desc);
create index if not exists idx_products_slug       on products (slug);

-- Full-text search index
create index if not exists idx_products_fts on products
  using gin(to_tsvector('english', name || ' ' || coalesce(description, '') || ' ' || category));

-- ── Auto-update updated_at trigger ───────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at
  before update on products
  for each row execute function update_updated_at();

-- ── Auto-update status based on stock ────────────────────────
create or replace function sync_product_status()
returns trigger as $$
begin
  if new.stock = 0 and new.status = 'active' then
    new.status = 'out_of_stock';
  elsif new.stock > 0 and new.status = 'out_of_stock' then
    new.status = 'active';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_status on products;
create trigger trg_products_status
  before insert or update of stock on products
  for each row execute function sync_product_status();

-- ── Row Level Security ────────────────────────────────────────
alter table products enable row level security;

-- Public can read active/out_of_stock products
create policy "Public can view non-archived products"
  on products for select
  using (status != 'archived');

-- Service role can do everything (bypasses RLS)
-- Note: service role key is used in server-side code only

-- ── Sample data (optional — remove in production) ────────────
-- insert into products (slug, name, description, price, stock, sizes, category, images) values
--   ('black-oversized-hoodie', 'Black Oversized Hoodie', 'Premium GSM oversized fit hoodie in jet black.', 1499, 12, ARRAY['S','M','L','XL'], 'Hoodies', ARRAY[]::text[]),
--   ('white-linen-shirt', 'White Linen Shirt', 'Breathable summer linen, relaxed fit.', 1299, 8, ARRAY['M','L','XL'], 'Tops', ARRAY[]::text[]);
