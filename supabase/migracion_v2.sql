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
create policy "catalog public read" on public.catalog_products for select to anon using (deleted_at is null and color_slug in ('negro','blanco','arena','verde-militar') and (coalesce(category,'streetwear') <> 'anime' or color_slug = 'negro'));
drop policy if exists "legacy authenticated read" on public.catalog_products;
create policy "legacy authenticated read" on public.catalog_products for select to authenticated using (true);
-- Rechaza nuevos modelos Anime de otros colores sin modificar registros antiguos.
create or replace function public.legacy_validate_anime_color() returns trigger
language plpgsql set search_path = '' as $
begin
  if tg_op = 'UPDATE' then
    if new.category is not distinct from old.category and new.color_slug is not distinct from old.color_slug then
      return new;
    end if;
  end if;
  if new.category = 'anime' and new.color_slug <> 'negro' then
    raise exception 'Los modelos Anime solo pueden publicarse en negro.';
  end if;
  return new;
end;
$;
drop trigger if exists legacy_anime_color on public.catalog_products;
create trigger legacy_anime_color before insert or update of category,color_slug
on public.catalog_products for each row execute function public.legacy_validate_anime_color();
commit;
