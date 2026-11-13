-- Comprobaciones tras aplicar results/importar.sql en una base de pruebas.
-- Solo lee. No cambia nada.

\echo '== 1. Obras reales importadas (esperado: las del plan, todas publicadas)'
select count(*) filter (where not is_fictional_demo) as reales,
       count(*) filter (where not is_fictional_demo and catalog_state = 'published') as publicadas,
       count(*) filter (where is_fictional_demo) as demostracion
from public.works;

\echo '== 2. Ninguna obra real sin título, sin autoría o sin tradición'
select w.canonical_title
from public.works w
where not w.is_fictional_demo
  and (not exists (select 1 from public.work_titles t where t.work_id = w.id)
    or not exists (select 1 from public.credits c where c.work_id = w.id)
    or not exists (
         select 1 from public.work_terms wt
         join public.taxonomy_terms t on t.id = wt.term_id
         where wt.work_id = w.id and t.scheme_id = 'tradition'));

\echo '== 3. Ningún ISBN repetido'
select value, count(*) from public.edition_identifiers
where scheme = 'isbn13' group by value having count(*) > 1;

\echo '== 4. Ninguna persona ni editorial duplicada por nombre'
select display_name, count(*) from public.people group by display_name having count(*) > 1;
select name, count(*) from public.publishers group by name having count(*) > 1;

\echo '== 5. Toda obra real tiene procedencia registrada'
select w.canonical_title
from public.works w
where not w.is_fictional_demo
  and not exists (select 1 from public.field_provenance p where p.work_id = w.id);

\echo '== 6. Reparto por tradición y por demografía'
select t.scheme_id, t.slug, count(*)
from public.work_terms wt
join public.taxonomy_terms t on t.id = wt.term_id
join public.works w on w.id = wt.work_id
where not w.is_fictional_demo and t.scheme_id in ('tradition', 'demography')
group by 1, 2 order by 1, 3 desc;

\echo '== 7. Ediciones españolas con su ISBN y su editorial'
select p.name as editorial, count(distinct e.id) as ediciones,
       count(distinct i.value) as isbn
from public.editions e
join public.publishers p on p.id = e.publisher_id
left join public.edition_identifiers i on i.edition_id = e.id and i.scheme = 'isbn13'
join public.publication_contents pc on pc.publication_id = e.publication_id
join public.works w on w.id = pc.work_id and not w.is_fictional_demo
group by 1 order by 2 desc;

\echo '== 8. Las lecturas de las personas siguen intactas'
select count(*) as lecturas, count(distinct user_id) as cuentas from public.reading_logs;
