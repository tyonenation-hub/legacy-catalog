-- LEGACY Store V2: migración aditiva, no borra modelos ni fotografías.
-- Ejecutar en Supabase SQL Editor después de realizar un respaldo.
begin;
alter table public.catalog_products add column if not exists category text not null default 'streetwear';
alter table public.catalog_products add column if not exists name text not null default '';
alter table public.catalog_products add column if not exists code text not null default '';
alter table public.catalog_products add column if not exists front_thumb_url text not null default '';
alter table public.catalog_products add column if not exists back_thumb_url text not null default '';
alter table public.catalog_products add column if not exists new_mode text not null default 'auto';
alter table public.catalog_products add column if not exists deleted_at timestamptz;
create index if not exists legacy_catalog_folder_idx on public.catalog_products(category,color_slug,created_at desc);
create index if not exists legacy_catalog_deleted_idx on public.catalog_products(deleted_at);
-- Las restricciones de colores anteriores se conservan para no invalidar registros históricos.
-- El frontend y el administrador V2 solo presentan los cuatro colores oficiales.
-- Acceso público: los modelos en papelera no se exponen a usuarios anónimos.
drop policy if exists "catalog public read" on public.catalog_products;
create policy "catalog public read" on public.catalog_products for select to anon using (deleted_at is null and color_slug in ('negro','blanco','arena','verde-militar'));
create policy "legacy authenticated read" on public.catalog_products for select to authenticated using (true);
commit;
