-- Amor de Vó: catálogo público, estoque e administração autenticada.
-- Execute este arquivo no SQL Editor do projeto Supabase.

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null default '',
  category text not null default 'Bolsas',
  price numeric(10,2) check (price is null or price >= 0),
  payment_terms text not null default '',
  stock integer not null default 0 check (stock >= 0),
  image_url text not null default '',
  image_urls text[] not null default '{}',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_public_order_idx
  on public.products (is_published, sort_order, created_at desc);

alter table public.products add column if not exists payment_terms text not null default '';
alter table public.products add column if not exists image_urls text[] not null default '{}';

create or replace function public.set_product_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
for each row execute function public.set_product_updated_at();

create or replace function public.is_store_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.store_admins where user_id = auth.uid()); $$;

revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to authenticated;

alter table public.products enable row level security;
alter table public.store_admins enable row level security;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.store_admins to authenticated;

drop policy if exists "Published products are public" on public.products;
create policy "Published products are public" on public.products
for select to anon, authenticated using (is_published = true);

drop policy if exists "Store admins manage products" on public.products;
create policy "Store admins manage products" on public.products
for all to authenticated using (public.is_store_admin())
with check (public.is_store_admin());

drop policy if exists "Admins can read their own admin row" on public.store_admins;
create policy "Admins can read their own admin row" on public.store_admins
for select to authenticated using (user_id = auth.uid());

-- Imagens públicas para a vitrine. Escrita restrita a administradores cadastrados.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Product photos are public" on storage.objects;
create policy "Product photos are public" on storage.objects
for select to anon, authenticated using (bucket_id = 'products');

drop policy if exists "Store admins upload product photos" on storage.objects;
create policy "Store admins upload product photos" on storage.objects
for insert to authenticated with check (bucket_id = 'products' and public.is_store_admin());

drop policy if exists "Store admins update product photos" on storage.objects;
create policy "Store admins update product photos" on storage.objects
for update to authenticated using (bucket_id = 'products' and public.is_store_admin())
with check (bucket_id = 'products' and public.is_store_admin());

drop policy if exists "Store admins delete product photos" on storage.objects;
create policy "Store admins delete product photos" on storage.objects
for delete to authenticated using (bucket_id = 'products' and public.is_store_admin());

-- Primeiro crie o usuário em Authentication > Users e copie seu UUID.
-- Depois execute, substituindo o UUID:
-- insert into public.store_admins (user_id) values ('UUID-DO-USUARIO');
