-- TINTOMO · DATA-01R · 0900 revisión previa a Supabase
-- Migración correctiva: las ocho anteriores no se han aplicado en ningún proyecto, pero se conservan
-- tal cual para que el historial sea lineal y auditable. Detalle y motivos en docs/DATA_01R_REVISION.md.

-- ─── 1. Taxonomías: sin límite rígido de demografía ni de tradición ─────────────────────────
-- Una obra puede tener más de una demografía (cambio de revista, edición en dos sellos) o
-- tradición (coproducciones). Lo que se limita es el término principal: uno por esquema.
update public.taxonomy_schemes set max_per_work = null where id in ('demography', 'tradition');

alter table public.work_terms
  add column certainty text not null default 'confirmed'
    check (certainty in ('confirmed', 'probable', 'disputed')),
  add column priority smallint not null default 1 check (priority between 1 and 9);

comment on column public.work_terms.certainty is
  'confirmed: según la fuente editorial; probable: deducido; disputed: fuentes en desacuerdo.';

create function private.check_single_primary_term() returns trigger
language plpgsql set search_path = '' as $$
declare
  scheme text;
begin
  if not new.is_primary then
    return new;
  end if;
  select t.scheme_id into scheme from public.taxonomy_terms t where t.id = new.term_id;
  if exists (
    select 1 from public.work_terms wt join public.taxonomy_terms t on t.id = wt.term_id
    where wt.work_id = new.work_id and wt.is_primary and t.scheme_id = scheme and wt.term_id <> new.term_id
  ) then
    raise exception 'la obra ya tiene un término principal de %', scheme using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger work_terms_single_primary before insert or update on public.work_terms
  for each row execute function private.check_single_primary_term();

-- ─── 2. Integrales y recopilatorios que recogen números concretos ───────────────────────────
-- Además de la obra y el tramo de capítulos, un contenido puede indicar de qué publicación procede
-- («este integral recoge los números 1 a 6»).
alter table public.publication_contents
  add column source_publication_id uuid references public.publications (id) on delete restrict,
  add constraint contents_source_not_self check (source_publication_id is null or source_publication_id <> publication_id);
create index publication_contents_source on public.publication_contents (source_publication_id)
  where source_publication_id is not null;

-- ─── 3. Diario de lectura e historial de reseñas ────────────────────────────────────────────
-- reading_logs sigue siendo la lectura (y cada relectura, con read_number). reading_events registra
-- sus momentos con fecha propia: empezar, avanzar, pausar, retomar, terminar o abandonar.
-- Registrar una relectura no obliga a publicar otra reseña.
create table public.reading_events (
  id uuid primary key default gen_random_uuid(),
  reading_log_id uuid not null references public.reading_logs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('started', 'progress', 'paused', 'resumed', 'finished', 'abandoned')),
  occurred_on date not null default current_date,
  progress_current integer check (progress_current >= 0),
  created_at timestamptz not null default now()
);
create index reading_events_log on public.reading_events (reading_log_id, occurred_on);
create index reading_events_user on public.reading_events (user_id, occurred_on desc);

create function private.check_reading_event_owner() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.reading_logs l where l.id = new.reading_log_id and l.user_id = new.user_id) then
    raise exception 'el evento debe ser de quien registra la lectura' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger reading_events_owner before insert or update on public.reading_events
  for each row execute function private.check_reading_event_owner();

-- La reseña principal sigue siendo una por persona y obra, pero sus versiones anteriores se conservan.
create table public.review_revisions (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  rating numeric(2, 1),
  body text,
  has_spoilers boolean not null,
  visibility public.visibility not null,
  replaced_at timestamptz not null default now()
);
create index review_revisions_review on public.review_revisions (review_id, replaced_at desc);

-- security definer: la persona no necesita permiso de escritura sobre el historial.
create function private.keep_review_revision() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (old.rating, old.body, old.has_spoilers, old.visibility) is distinct from
     (new.rating, new.body, new.has_spoilers, new.visibility) then
    insert into public.review_revisions (review_id, author_id, rating, body, has_spoilers, visibility)
    values (old.id, old.author_id, old.rating, old.body, old.has_spoilers, old.visibility);
  end if;
  return new;
end;
$$;
create trigger reviews_keep_revision after update on public.reviews
  for each row execute function private.keep_review_revision();

-- La autoría y la obra de una reseña no cambian: se borra y se crea otra.
create function private.freeze_review_identity() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.author_id <> old.author_id or new.work_id <> old.work_id then
    raise exception 'una reseña no cambia de autoría ni de obra' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger reviews_freeze_identity before update on public.reviews
  for each row execute function private.freeze_review_identity();

-- ─── 4. Favoritos: reordenar sin choques y de forma atómica ─────────────────────────────────
-- La unicidad de la posición se comprueba al confirmar, no fila a fila: un intercambio 1↔2 es válido.
alter table public.favorite_works drop constraint favorite_works_user_id_position_key;
alter table public.favorite_works
  add constraint favorite_works_position_unique unique (user_id, position) deferrable initially deferred;

-- Sustituye los favoritos de la sesión en una sola operación. security invoker: aplica RLS.
-- El bloqueo consultivo serializa dos llamadas simultáneas de la misma persona.
create function public.set_favorite_works(work_ids uuid[]) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  me uuid := auth.uid();
  total int := coalesce(array_length(work_ids, 1), 0);
begin
  if me is null then
    raise exception 'hace falta una sesión' using errcode = '42501';
  end if;
  if total > 5 then
    raise exception 'como máximo cinco favoritos' using errcode = 'check_violation';
  end if;
  if (select count(distinct id) from unnest(work_ids) as id) <> total then
    raise exception 'favoritos repetidos' using errcode = 'check_violation';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  delete from public.favorite_works where user_id = me;
  insert into public.favorite_works (user_id, work_id, position)
  select me, item.id, item.ord::smallint from unnest(work_ids) with ordinality as item (id, ord);
end;
$$;

-- ─── 5. Perfiles públicos y privados ────────────────────────────────────────────────────────
-- Perfil privado: lo marcado como público solo lo ven seguidores autorizados, y anónimo no ve el perfil.
alter table public.profiles add column is_public boolean not null default true;

create function private.profile_is_public(owner_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_public from public.profiles p where p.id = owner_id), false)
$$;

create function private.is_approved_follower(owner_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.follows f
    where f.follower_id = auth.uid() and f.followee_id = owner_id and f.approved_for_restricted
  )
$$;

create or replace function private.can_view(owner_id uuid, level text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when owner_id = auth.uid() then true
    when private.is_blocked_between(owner_id, auth.uid()) then false
    when level = 'public' and private.profile_is_public(owner_id) then true
    when level in ('public', 'followers') then private.is_approved_follower(owner_id)
    else false
  end
$$;

drop policy read_profiles on public.profiles;
create policy read_profiles on public.profiles for select to anon, authenticated
  using (
    not private.is_blocked_between(id, (select auth.uid()))
    and (is_public or (select auth.uid()) is not null)
  );

-- Recuentos: de un perfil privado solo los ve su dueño o quien tiene acceso.
create or replace function public.follow_counts(profile_id uuid)
returns table (followers bigint, following bigint)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*) from public.follows f where f.followee_id = profile_id),
    (select count(*) from public.follows f where f.follower_id = profile_id)
  where not private.is_blocked_between(profile_id, auth.uid())
    and (profile_id = auth.uid() or private.profile_is_public(profile_id) or private.is_approved_follower(profile_id))
$$;

grant update (is_public) on public.profiles to authenticated;

-- ─── 6. Novedades: fecha anunciada frente a confirmada, cancelación y editorial española ────
alter table public.editions
  add column expected_status text check (expected_status in ('estimated', 'announced', 'confirmed')),
  add column cancelled_on date;
update public.editions set expected_status = 'announced' where expected_on is not null;
alter table public.editions
  add constraint expected_needs_status check ((expected_on is null) = (expected_status is null)),
  add constraint cancelled_not_released check (release_status <> 'cancelled' or released_on is null),
  add constraint cancelled_on_only_when_cancelled check (cancelled_on is null or release_status = 'cancelled');

comment on column public.editions.expected_status is
  'estimated: estimación interna; announced: anunciada por la editorial; confirmed: confirmada con fecha firme.';

alter table public.release_announcements
  add column publisher_id uuid references public.publishers (id) on delete set null,
  add column reported_expected_status text check (reported_expected_status in ('estimated', 'announced', 'confirmed'));
create index release_announcements_publisher on public.release_announcements (publisher_id) where publisher_id is not null;

-- ─── 7. Permisos de lo nuevo ────────────────────────────────────────────────────────────────
alter table public.reading_events enable row level security;
alter table public.review_revisions enable row level security;

grant select on public.reading_events to anon;
grant select, insert, update, delete on public.reading_events to authenticated;
grant select on public.review_revisions to authenticated;
grant all on public.reading_events, public.review_revisions to service_role;

-- Un evento se ve si se ve su lectura (la subconsulta aplica el RLS de reading_logs).
create policy read_visible on public.reading_events for select to anon, authenticated
  using (exists (select 1 from public.reading_logs l where l.id = reading_log_id));
create policy write_own on public.reading_events for insert to authenticated with check (user_id = (select auth.uid()));
create policy update_own on public.reading_events for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy delete_own on public.reading_events for delete to authenticated using (user_id = (select auth.uid()));

-- El historial de una reseña es solo de su autoría.
create policy read_own on public.review_revisions for select to authenticated using (author_id = (select auth.uid()));

revoke all on function public.set_favorite_works(uuid[]) from public, anon;
grant execute on function public.set_favorite_works(uuid[]) to authenticated, service_role;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;
revoke all on function public.follow_counts(uuid) from public;
grant execute on function public.follow_counts(uuid) to anon, authenticated, service_role;

-- ─── 8. Privilegios por defecto ─────────────────────────────────────────────────────────────
-- Supabase concede por defecto todo sobre las tablas y funciones nuevas de public a anon y
-- authenticated. A partir de aquí, cada tabla o función nueva nace sin permisos para la app y su
-- migración debe concederlos de forma explícita. Afecta a lo que cree el rol postgres.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, public;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
