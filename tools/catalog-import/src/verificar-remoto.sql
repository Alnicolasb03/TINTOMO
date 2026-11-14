-- Verificación del primer lote en el catálogo remoto. Solo lee.
select
  w.canonical_title as obra,
  w.catalog_state as estado,
  w.first_published_year as ano_obra,
  s.title as serie,
  p.number_label as num,
  p.title as tomo,
  ed.name as editorial,
  e.format_id as formato,
  i.scheme as esquema,
  i.value as isbn,
  x.external_id as wikidata,
  (select count(*) from public.work_titles t where t.work_id = w.id) as titulos,
  (select count(*) from public.credits c where c.work_id = w.id) as autoria,
  (select count(*) from public.work_terms wt where wt.work_id = w.id) as terminos,
  (select count(*) from public.field_provenance f where f.work_id = w.id or f.edition_id = e.id) as procedencias
from public.works w
join public.publication_contents pc on pc.work_id = w.id
join public.publications p on p.id = pc.publication_id
join public.series s on s.id = p.series_id
join public.editions e on e.publication_id = p.id
join public.publishers ed on ed.id = e.publisher_id
left join public.edition_identifiers i on i.edition_id = e.id
left join public.external_ids x on x.work_id = w.id and x.source_id = 'wikidata'
order by w.canonical_title;
