-- TINTOMO · DATA-01 · 0400 novedades
-- Cada anuncio de una fuente queda registrado con su fecha de comprobación y su verificación.
-- El estado consolidado vive en editions (release_status, expected_on, released_on).
-- No hay ninguna fuente editorial conectada: esta tabla está vacía hasta que se apruebe una.

create table public.release_announcements (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions (id) on delete cascade,
  source_id text not null references public.metadata_sources (id),
  source_url text,
  announced_on date,
  expected_on date,
  expected_precision public.date_precision,
  reported_status text not null check (reported_status in ('announced', 'published', 'postponed', 'cancelled')),
  reported_released_on date,
  last_checked_at timestamptz not null default now(),
  verification text not null default 'unverified'
    check (verification in ('unverified', 'source_confirmed', 'publisher_confirmed', 'contradicted', 'retracted')),
  notes text,
  created_at timestamptz not null default now(),
  constraint announcement_expected_precision check ((expected_on is null) = (expected_precision is null))
);
create index release_announcements_edition on public.release_announcements (edition_id, last_checked_at desc);
create index release_announcements_pending on public.release_announcements (verification)
  where verification in ('unverified', 'contradicted');

-- Calendario de novedades por sección (Cómics, Manga...). Usa los permisos de quien consulta.
create view public.release_calendar with (security_invoker = true) as
select
  e.id as edition_id,
  e.publication_id,
  p.series_id,
  e.publisher_id,
  e.release_status,
  e.expected_on,
  e.expected_precision,
  e.released_on,
  coalesce(e.released_on, e.expected_on) as calendar_date,
  section.section_id,
  (select max(a.last_checked_at) from public.release_announcements a where a.edition_id = e.id) as last_checked_at,
  exists (
    select 1 from public.release_announcements a
    where a.edition_id = e.id and a.verification in ('source_confirmed', 'publisher_confirmed')
  ) as is_verified
from public.editions e
join public.publications p on p.id = e.publication_id
cross join lateral (
  select distinct st.section_id
  from public.publication_contents pc
  join public.work_terms wt on wt.work_id = pc.work_id
  join public.catalog_section_terms st on st.term_id = wt.term_id
  where pc.publication_id = e.publication_id
) section;
