-- Ejecutar por separado DESPUÉS de identificar el UUID real del administrador
-- (Authentication > Users). Sustituir el UUID de ejemplo antes de ejecutar.
-- Esta migración no crea una cuenta ni modifica contraseñas.
begin;
create table if not exists public.legacy_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.legacy_admins enable row level security;
revoke all on public.legacy_admins from anon, authenticated;
insert into public.legacy_admins(user_id) values ('00000000-0000-0000-0000-000000000000'::uuid) on conflict do nothing;
create or replace function public.legacy_is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.legacy_admins where user_id=auth.uid()) $$;
revoke all on function public.legacy_is_admin() from public;
grant execute on function public.legacy_is_admin() to authenticated;
drop policy if exists "legacy authenticated read" on public.catalog_products;
create policy "legacy authenticated read" on public.catalog_products for select to authenticated using (public.legacy_is_admin() or (deleted_at is null and color_slug in ('negro','blanco','arena','verde-militar') and (coalesce(category,'streetwear') <> 'anime' or color_slug = 'negro')));
drop policy if exists "catalog admin insert" on public.catalog_products;
drop policy if exists "catalog admin update" on public.catalog_products;
drop policy if exists "catalog admin delete" on public.catalog_products;
create policy "catalog admin insert" on public.catalog_products for insert to authenticated with check (public.legacy_is_admin());
create policy "catalog admin update" on public.catalog_products for update to authenticated using (public.legacy_is_admin()) with check (public.legacy_is_admin());
create policy "catalog admin delete" on public.catalog_products for delete to authenticated using (public.legacy_is_admin());
drop policy if exists "catalog storage admin insert" on storage.objects;
drop policy if exists "catalog storage admin update" on storage.objects;
drop policy if exists "catalog storage admin delete" on storage.objects;
create policy "catalog storage admin insert" on storage.objects for insert to authenticated with check (bucket_id='catalog-products' and public.legacy_is_admin());
create policy "catalog storage admin update" on storage.objects for update to authenticated using (bucket_id='catalog-products' and public.legacy_is_admin()) with check (bucket_id='catalog-products' and public.legacy_is_admin());
create policy "catalog storage admin delete" on storage.objects for delete to authenticated using (bucket_id='catalog-products' and public.legacy_is_admin());
commit;
