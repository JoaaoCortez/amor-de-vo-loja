-- Execute uma única vez no SQL Editor do Supabase para habilitar várias fotos por produto.
alter table public.products
  add column if not exists image_urls text[] not null default '{}';
