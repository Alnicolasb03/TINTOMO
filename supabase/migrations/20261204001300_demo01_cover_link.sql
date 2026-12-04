-- DEMO-01 etapa C: una portada puede ser un enlace, no solo un archivo propio.
--
-- `cover_assets` se diseñó para alojar el archivo (`storage_path`), que es lo
-- correcto para arte propio. Pero la única base de uso documentada que existe
-- hoy para las portadas de ediciones reales es **enlazar** la imagen que ya
-- sirve un tercero, sin copiarla ni alojarla. Ver docs/COVER_RIGHTS.md.
--
-- Enlazar y redistribuir no son lo mismo, y el esquema tiene que poder
-- distinguirlos: de ahí una columna aparte y un origen aparte, en lugar de
-- meter una URL en `storage_path`.
--
-- La tabla está vacía en local y en tintomo-dev (0 filas comprobadas el
-- 2026-12-04), así que ninguna fila existente cambia de significado.

alter table public.cover_assets alter column storage_path drop not null;

alter table public.cover_assets add column source_url text;

comment on column public.cover_assets.source_url is
  'URL pública desde la que se MUESTRA la portada, servida por un tercero. No se descarga ni se copia el archivo. Excluyente con storage_path.';

comment on column public.cover_assets.storage_path is
  'Ruta del archivo alojado por nosotros. Excluyente con source_url.';

-- Una portada está en un sitio o en el otro, nunca en los dos ni en ninguno.
alter table public.cover_assets
  add constraint cover_one_location check (num_nonnulls(storage_path, source_url) = 1);

-- Nuevo origen: la imagen es de un tercero y solo se enlaza.
alter table public.cover_assets drop constraint cover_assets_origin_check;
alter table public.cover_assets
  add constraint cover_assets_origin_check
    check (origin in ('licensed', 'publisher_provided', 'own', 'ai_generated', 'external_link'));

-- El origen y el sitio van de la mano: si se enlaza, el origen lo dice.
alter table public.cover_assets
  add constraint linked_needs_origin check ((origin = 'external_link') = (source_url is not null));

-- Un enlace es https. Nada de http, ni de rutas relativas, ni de data:.
alter table public.cover_assets
  add constraint linked_is_https check (source_url is null or source_url like 'https://%');
