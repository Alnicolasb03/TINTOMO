-- TINTOMO · DATA-01 · 0700 seguridad
-- Dos barreras: privilegios (GRANT) y Row Level Security. Supabase concede por defecto todo
-- sobre public a anon y authenticated; aquí se retira y se vuelve a conceder solo lo necesario.
-- Las escrituras del catálogo quedan reservadas a service_role (procesos de servidor, nunca la app).
-- En las políticas se usa (select auth.uid()) para que se evalúe una vez por consulta.

-- ─── Funciones de visibilidad ────────────────────────────────────────────────────────────────
-- security definer: leen follows, blocks y catálogo sin depender del RLS de quien pregunta,
-- pero solo devuelven un booleano. search_path vacío para evitar suplantaciones.

create function private.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select a is not null and b is not null and exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  )
$$;

-- Regla única de visibilidad del contenido personal, equivalente a canView de la app.
create function private.can_view(owner_id uuid, level text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when owner_id = auth.uid() then true
    when private.is_blocked_between(owner_id, auth.uid()) then false
    when level = 'public' then true
    when level = 'followers' then exists (
      select 1 from public.follows f
      where f.follower_id = auth.uid() and f.followee_id = owner_id and f.approved_for_restricted
    )
    else false
  end
$$;

create function private.collection_visible(owner_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.can_view(owner_id, (select p.collection_visibility from public.profiles p where p.id = owner_id))
$$;

create function private.favorites_visible(owner_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.can_view(owner_id, (select p.favorites_visibility from public.profiles p where p.id = owner_id))
$$;

create function private.work_visible(id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.works w where w.id = $1 and w.catalog_state = 'published')
$$;

create function private.series_visible(id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.series s where s.id = $1 and s.catalog_state = 'published')
$$;

create function private.publication_visible(id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.publications p
    where p.id = $1 and p.catalog_state = 'published'
      and (p.series_id is null or private.series_visible(p.series_id))
  )
$$;

create function private.edition_visible(id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.editions e
    where e.id = $1 and e.catalog_state = 'published' and private.publication_visible(e.publication_id)
  )
$$;

-- Para tablas que apuntan a una de varias entidades (identificadores externos, procedencia).
create function private.target_visible(
  work uuid, person uuid, publisher uuid, series uuid, publication uuid, edition uuid
) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when work is not null then private.work_visible(work)
    when series is not null then private.series_visible(series)
    when publication is not null then private.publication_visible(publication)
    when edition is not null then private.edition_visible(edition)
    else person is not null or publisher is not null
  end
$$;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;

-- Recuentos de seguimiento sin exponer quién sigue a quién.
create function public.follow_counts(profile_id uuid)
returns table (followers bigint, following bigint)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*) from public.follows f where f.followee_id = profile_id),
    (select count(*) from public.follows f where f.follower_id = profile_id)
  where not private.is_blocked_between(profile_id, auth.uid())
$$;
revoke all on function public.follow_counts(uuid) from public;
grant execute on function public.follow_counts(uuid) to anon, authenticated, service_role;

-- ─── Privilegios ─────────────────────────────────────────────────────────────────────────────

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

-- Catálogo y referencia: solo lectura para la app.
grant select on
  public.languages, public.countries, public.metadata_sources,
  public.publishers, public.people, public.person_aliases, public.credit_roles,
  public.works, public.work_titles, public.work_relations, public.work_publishers, public.chapters,
  public.series, public.publication_kinds, public.publications, public.publication_contents,
  public.edition_formats, public.editions, public.edition_identifiers, public.edition_relations,
  public.credits, public.external_ids, public.field_provenance, public.cover_assets,
  public.taxonomy_schemes, public.taxonomy_terms, public.taxonomy_term_labels, public.work_terms,
  public.catalog_sections, public.catalog_section_labels, public.catalog_section_terms, public.catalog_shortcuts,
  public.release_announcements, public.release_calendar
to anon, authenticated;

-- Contenido personal que puede ser público: lectura para anon según RLS.
grant select on
  public.profiles, public.favorite_works, public.reading_logs, public.copies,
  public.wishlist_entries, public.lists, public.list_items, public.reviews
to anon;

-- Personas con sesión: lectura según RLS y escritura de lo propio.
grant select, insert, delete on
  public.favorite_works, public.reading_logs, public.copies, public.copy_notes,
  public.wishlist_entries, public.lists, public.list_items, public.reviews,
  public.follows, public.blocks, public.recommendation_consents
to authenticated;
grant update on
  public.favorite_works, public.reading_logs, public.copies, public.copy_notes,
  public.wishlist_entries, public.lists, public.list_items, public.reviews, public.recommendation_consents
to authenticated;
grant select, insert on public.profiles to authenticated;
-- Ni el id ni las fechas de un perfil se cambian desde la app.
grant update (handle, display_name, bio, ink, show_header, favorites_visibility, collection_visibility, locale)
  on public.profiles to authenticated;
-- De un seguimiento solo cambia la autorización, y solo la da quien es seguido (política abajo).
grant update (approved_for_restricted) on public.follows to authenticated;
-- Las recomendaciones las escribe el servidor; la persona solo puede descartarlas.
grant select on public.recommendations, public.recommendation_reasons to authenticated;
grant update (dismissed_at) on public.recommendations to authenticated;

-- ─── Row Level Security ─────────────────────────────────────────────────────────────────────

do $$
declare
  t text;
begin
  foreach t in array array[
    'languages', 'countries', 'metadata_sources', 'publishers', 'people', 'person_aliases', 'credit_roles',
    'works', 'work_titles', 'work_relations', 'work_publishers', 'chapters', 'series', 'publication_kinds',
    'publications', 'publication_contents', 'edition_formats', 'editions', 'edition_identifiers',
    'edition_relations', 'credits', 'external_ids', 'field_provenance', 'cover_assets',
    'taxonomy_schemes', 'taxonomy_terms', 'taxonomy_term_labels', 'work_terms', 'catalog_sections',
    'catalog_section_labels', 'catalog_section_terms', 'catalog_shortcuts', 'release_announcements',
    'profiles', 'follows', 'blocks', 'favorite_works', 'reading_logs', 'copies', 'copy_notes',
    'wishlist_entries', 'lists', 'list_items', 'reviews',
    'recommendation_consents', 'recommendations', 'recommendation_reasons'
  ] loop
    -- Sin FORCE: las funciones security definer de private, propiedad de postgres, deben poder leer.
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Referencia: abierta.
create policy read_all on public.languages for select to anon, authenticated using (true);
create policy read_all on public.countries for select to anon, authenticated using (true);
create policy read_all on public.metadata_sources for select to anon, authenticated using (true);
create policy read_all on public.publishers for select to anon, authenticated using (true);
create policy read_all on public.people for select to anon, authenticated using (true);
create policy read_all on public.person_aliases for select to anon, authenticated using (true);
create policy read_all on public.credit_roles for select to anon, authenticated using (true);
create policy read_all on public.publication_kinds for select to anon, authenticated using (true);
create policy read_all on public.edition_formats for select to anon, authenticated using (true);
create policy read_all on public.taxonomy_schemes for select to anon, authenticated using (true);
create policy read_active on public.taxonomy_terms for select to anon, authenticated using (is_active);
create policy read_all on public.taxonomy_term_labels for select to anon, authenticated using (true);
create policy read_visible on public.catalog_sections for select to anon, authenticated using (is_visible);
create policy read_all on public.catalog_section_labels for select to anon, authenticated using (true);
create policy read_all on public.catalog_section_terms for select to anon, authenticated using (true);
create policy read_visible on public.catalog_shortcuts for select to anon, authenticated using (is_visible);

-- Catálogo: solo lo publicado.
create policy read_published on public.works for select to anon, authenticated using (catalog_state = 'published');
create policy read_published on public.work_titles for select to anon, authenticated using (private.work_visible(work_id));
create policy read_published on public.work_relations for select to anon, authenticated
  using (private.work_visible(from_work_id) and private.work_visible(to_work_id));
create policy read_published on public.work_publishers for select to anon, authenticated using (private.work_visible(work_id));
create policy read_published on public.chapters for select to anon, authenticated using (private.work_visible(work_id));
create policy read_published on public.work_terms for select to anon, authenticated using (private.work_visible(work_id));
create policy read_published on public.series for select to anon, authenticated using (catalog_state = 'published');
create policy read_published on public.publications for select to anon, authenticated using (private.publication_visible(id));
create policy read_published on public.publication_contents for select to anon, authenticated
  using (private.publication_visible(publication_id) and private.work_visible(work_id));
create policy read_published on public.editions for select to anon, authenticated using (private.edition_visible(id));
create policy read_published on public.edition_identifiers for select to anon, authenticated using (private.edition_visible(edition_id));
create policy read_published on public.edition_relations for select to anon, authenticated
  using (private.edition_visible(from_edition_id) and private.edition_visible(to_edition_id));
create policy read_published on public.credits for select to anon, authenticated
  using (private.target_visible(work_id, null, null, null, publication_id, edition_id));
create policy read_published on public.external_ids for select to anon, authenticated
  using (private.target_visible(work_id, person_id, publisher_id, series_id, publication_id, edition_id));
create policy read_published on public.field_provenance for select to anon, authenticated
  using (private.target_visible(work_id, person_id, publisher_id, series_id, publication_id, edition_id));
-- Una portada solo se muestra aprobada, con derechos documentados.
create policy read_approved on public.cover_assets for select to anon, authenticated
  using (status = 'approved' and private.target_visible(work_id, null, null, null, null, edition_id));
create policy read_published on public.release_announcements for select to anon, authenticated
  using (verification <> 'retracted' and private.edition_visible(edition_id));

-- Perfiles: identidad pública, salvo bloqueo. Cada cual crea y edita el suyo.
create policy read_profiles on public.profiles for select to anon, authenticated
  using (not private.is_blocked_between(id, (select auth.uid())));
create policy insert_own on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Seguimiento: lo ven las dos partes. Seguir lo decide quien sigue; autorizar, quien es seguido.
create policy read_own_edges on public.follows for select to authenticated
  using ((select auth.uid()) in (follower_id, followee_id));
create policy follow_as_self on public.follows for insert to authenticated
  with check (
    follower_id = (select auth.uid()) and not approved_for_restricted
    and not private.is_blocked_between(follower_id, followee_id)
  );
create policy followee_approves on public.follows for update to authenticated
  using (followee_id = (select auth.uid())) with check (followee_id = (select auth.uid()));
create policy either_side_removes on public.follows for delete to authenticated
  using ((select auth.uid()) in (follower_id, followee_id));

create policy own_blocks on public.blocks for all to authenticated
  using (blocker_id = (select auth.uid())) with check (blocker_id = (select auth.uid()));

-- Contenido personal: se lee según su visibilidad y solo su dueño lo escribe.
create policy read_visible on public.favorite_works for select to anon, authenticated using (private.favorites_visible(user_id));
create policy write_own on public.favorite_works for insert to authenticated with check (user_id = (select auth.uid()));
create policy update_own on public.favorite_works for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy delete_own on public.favorite_works for delete to authenticated using (user_id = (select auth.uid()));

create policy read_visible on public.reading_logs for select to anon, authenticated using (private.can_view(user_id, visibility));
create policy write_own on public.reading_logs for insert to authenticated with check (user_id = (select auth.uid()));
create policy update_own on public.reading_logs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy delete_own on public.reading_logs for delete to authenticated using (user_id = (select auth.uid()));

create policy read_visible on public.copies for select to anon, authenticated using (private.collection_visible(user_id));
create policy write_own on public.copies for insert to authenticated with check (user_id = (select auth.uid()));
create policy update_own on public.copies for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy delete_own on public.copies for delete to authenticated using (user_id = (select auth.uid()));

create policy own_notes on public.copy_notes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy read_visible on public.wishlist_entries for select to anon, authenticated using (private.can_view(user_id, visibility));
create policy write_own on public.wishlist_entries for insert to authenticated with check (user_id = (select auth.uid()));
create policy update_own on public.wishlist_entries for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy delete_own on public.wishlist_entries for delete to authenticated using (user_id = (select auth.uid()));

create policy read_visible on public.lists for select to anon, authenticated using (private.can_view(owner_id, visibility));
create policy write_own on public.lists for insert to authenticated with check (owner_id = (select auth.uid()));
create policy update_own on public.lists for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy delete_own on public.lists for delete to authenticated using (owner_id = (select auth.uid()));

-- Los elementos de una lista siguen a su lista (la subconsulta aplica el RLS de lists).
create policy read_visible on public.list_items for select to anon, authenticated
  using (exists (select 1 from public.lists l where l.id = list_id));
create policy write_own on public.list_items for insert to authenticated
  with check (exists (select 1 from public.lists l where l.id = list_id and l.owner_id = (select auth.uid())));
create policy update_own on public.list_items for update to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.lists l where l.id = list_id and l.owner_id = (select auth.uid())));
create policy delete_own on public.list_items for delete to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.owner_id = (select auth.uid())));

create policy read_visible on public.reviews for select to anon, authenticated using (private.can_view(author_id, visibility));
create policy write_own on public.reviews for insert to authenticated with check (author_id = (select auth.uid()));
create policy update_own on public.reviews for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy delete_own on public.reviews for delete to authenticated using (author_id = (select auth.uid()));

-- Recomendaciones: cada persona ve solo las suyas y sus motivos.
create policy own_consents on public.recommendation_consents for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy read_own on public.recommendations for select to authenticated using (user_id = (select auth.uid()));
create policy dismiss_own on public.recommendations for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy read_own on public.recommendation_reasons for select to authenticated
  using (exists (select 1 from public.recommendations r where r.id = recommendation_id and r.user_id = (select auth.uid())));
