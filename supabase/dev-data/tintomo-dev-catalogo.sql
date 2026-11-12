-- TINTOMO · DATA-02B1 · catálogo mínimo de PRUEBA para el proyecto de desarrollo tintomo-dev.
-- NO es una migración ni forma parte de seed.sql: ningún `db push` lo aplica. Se ejecuta a mano,
-- solo con autorización expresa, con:
--   npx supabase db query --remote -f ../../supabase/dev-data/tintomo-dev-catalogo.sql --workdir ../..
-- Para quitarlo: tintomo-dev-catalogo-retirar.sql.
--
-- Dos obras inventadas, sin personas, editoriales, ediciones ni portadas. Se reconocen por:
--   - is_fictional_demo = true;
--   - identificadores fijos con prefijo d0000000-0000-4000-8000-00000000d0…;
--   - «(prueba de desarrollo)» en el título.

begin;

-- Freno: si la base ya tiene catálogo real (obras no ficticias), no es un proyecto de desarrollo vacío.
do $$
begin
  if exists (select 1 from public.works where not is_fictional_demo) then
    raise exception 'Hay obras reales en esta base: el catálogo de prueba solo va en tintomo-dev sin catálogo real.';
  end if;
end;
$$;

insert into public.works (id, canonical_title, original_language, country_of_origin, catalog_state, is_fictional_demo) values
  ('d0000000-0000-4000-8000-00000000d001', 'Obra de prueba TINTOMO 1 (prueba de desarrollo)', 'es', 'ES', 'published', true),
  ('d0000000-0000-4000-8000-00000000d002', 'Obra de prueba TINTOMO 2 (prueba de desarrollo)', 'ja', 'JP', 'published', true)
on conflict (id) do nothing;

insert into public.work_titles (work_id, title, language_code, kind, is_primary) values
  ('d0000000-0000-4000-8000-00000000d001', 'Obra de prueba TINTOMO 1 (prueba de desarrollo)', 'es', 'original', true),
  ('d0000000-0000-4000-8000-00000000d002', 'Obra de prueba TINTOMO 2 (prueba de desarrollo)', 'es', 'original', true)
on conflict do nothing;

-- Tradición: una en Cómics (cómic español) y otra en Manga, para probar los filtros por sección.
insert into public.work_terms (work_id, term_id, is_primary)
select 'd0000000-0000-4000-8000-00000000d001'::uuid, t.id, true from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_spanish'
union all
select 'd0000000-0000-4000-8000-00000000d002'::uuid, t.id, true from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict do nothing;

commit;
