-- TINTOMO · DATA-02A · 1100 recuentos de seguimiento con privilegios mínimos
-- El Security Advisor de la nube avisa de que public.follow_counts es SECURITY DEFINER y la pueden
-- ejecutar anon y authenticated por /rest/v1/rpc. Su dueño, postgres, tiene BYPASSRLS y es dueño de
-- todas las tablas. Pasarla a INVOKER y delegar en otra función de postgres solo callaría el aviso.
-- Aquí el recuento lo hace un rol que solo puede leer dos columnas de follows:
--   public.follow_counts (INVOKER, quien llama)
--     → private.follow_counts_for (DEFINER, tintomo_follow_counter: solo SELECT de follows)
--         → private.can_see_follow_counts (DEFINER, postgres: solo devuelve un booleano)
-- Mismo comportamiento: recuentos de un perfil propio, público o con seguimiento autorizado, y nada si hay
-- bloqueo. Detalle en docs/DATA_02A_SUPABASE.md.

-- ─── Rol mínimo ──────────────────────────────────────────────────────────────────────────────
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'tintomo_follow_counter') then
    create role tintomo_follow_counter nologin noinherit nobypassrls;
  end if;
end;
$$;
comment on role tintomo_follow_counter is
  'Dueño de private.follow_counts_for. Solo lee follower_id y followee_id de public.follows. Sin login.';

grant usage on schema public, private to tintomo_follow_counter;
grant select (follower_id, followee_id) on public.follows to tintomo_follow_counter;
-- RLS sigue activo en follows: este rol solo ve filas mediante su propia política.
create policy count_edges on public.follows for select to tintomo_follow_counter using (true);

-- ─── Regla de visibilidad: booleano, como las demás funciones de private ─────────────────────
create function private.can_see_follow_counts(profile_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select not private.is_blocked_between(profile_id, auth.uid())
    and (
      profile_id = auth.uid()
      or private.profile_is_public(profile_id)
      or private.is_approved_follower(profile_id)
    )
$$;
revoke all on function private.can_see_follow_counts(uuid) from public, anon, authenticated;
grant execute on function private.can_see_follow_counts(uuid) to tintomo_follow_counter, service_role;

-- ─── Recuento con el rol mínimo ──────────────────────────────────────────────────────────────
create function private.follow_counts_for(profile_id uuid)
returns table (followers bigint, following bigint)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*) from public.follows f where f.followee_id = profile_id),
    (select count(*) from public.follows f where f.follower_id = profile_id)
  where private.can_see_follow_counts(profile_id)
$$;
revoke all on function private.follow_counts_for(uuid) from public;
grant execute on function private.follow_counts_for(uuid) to anon, authenticated, service_role;

-- Cambiar el dueño exige poder actuar como el rol nuevo y que este tenga CREATE en el esquema.
-- Ambos permisos se conceden solo para el cambio y se retiran a continuación.
grant tintomo_follow_counter to postgres;
grant create on schema private to tintomo_follow_counter;
alter function private.follow_counts_for(uuid) owner to tintomo_follow_counter;
revoke create on schema private from tintomo_follow_counter;
revoke tintomo_follow_counter from postgres;

-- ─── Función expuesta: misma firma y mismos permisos, ahora INVOKER ──────────────────────────
create or replace function public.follow_counts(profile_id uuid)
returns table (followers bigint, following bigint)
language sql stable security invoker set search_path = '' as $$
  select * from private.follow_counts_for(profile_id)
$$;
