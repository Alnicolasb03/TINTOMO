-- TINTOMO · DATA-01 · 0500 usuarios
-- Lectura, propiedad y deseo son tres registros independientes. Todo lo personal nace privado.
-- El acceso real lo deciden las políticas RLS de 0700; las columnas de visibilidad solo lo declaran.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null check (handle ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null check (length(trim(display_name)) between 1 and 60),
  bio text not null default '' check (length(bio) <= 300),
  ink text not null default 'cyan' check (ink in ('cyan', 'magenta', 'yellow')),
  show_header boolean not null default false,
  -- Escaparate que la persona elige: visible por defecto. Lectura, colección y deseos, privados.
  favorites_visibility public.visibility not null default 'public',
  collection_visibility public.visibility not null default 'private',
  locale text not null default 'es' references public.languages (code),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- El identificador es único sin distinguir mayúsculas.
create unique index profiles_handle on public.profiles (lower(handle));

-- Seguir es unilateral. El acceso a lo restringido lo concede quien es seguido.
create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  approved_for_restricted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  constraint follow_not_self check (follower_id <> followee_id)
);
create index follows_followee on public.follows (followee_id);

-- Bloquear oculta en ambos sentidos. Lo aplican las funciones de visibilidad.
create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint block_not_self check (blocker_id <> blocked_id)
);
create index blocks_blocked on public.blocks (blocked_id);

-- Bloquear rompe el seguimiento en los dos sentidos.
create function private.drop_follows_on_block() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.follows
  where (follower_id = new.blocker_id and followee_id = new.blocked_id)
     or (follower_id = new.blocked_id and followee_id = new.blocker_id);
  return new;
end;
$$;
create trigger blocks_drop_follows after insert on public.blocks
  for each row execute function private.drop_follows_on_block();

-- Hasta cinco obras favoritas, en el orden que elige la persona.
create table public.favorite_works (
  user_id uuid not null references public.profiles (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete cascade,
  position smallint not null check (position between 1 and 5),
  primary key (user_id, work_id),
  unique (user_id, position)
);
create index favorite_works_work on public.favorite_works (work_id);

create table public.reading_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- La lectura es de una obra; la edición o la publicación concreta son opcionales.
  work_id uuid not null references public.works (id) on delete restrict,
  edition_id uuid references public.editions (id) on delete set null,
  publication_id uuid references public.publications (id) on delete set null,
  status text not null check (status in ('reading', 'finished', 'pending', 'paused', 'abandoned')),
  progress_unit text check (progress_unit in ('volume', 'chapter', 'page')),
  progress_current integer check (progress_current >= 0),
  progress_total integer check (progress_total > 0),
  started_on date,
  finished_on date,
  -- Una relectura es otro registro con un número mayor.
  read_number smallint not null default 1 check (read_number >= 1),
  visibility public.visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, work_id, read_number),
  constraint progress_complete check (
    (progress_unit is null and progress_current is null and progress_total is null)
    or (progress_unit is not null and progress_current is not null)
  ),
  constraint progress_within_total check (progress_total is null or progress_current <= progress_total),
  constraint dates_in_order check (finished_on is null or started_on is null or finished_on >= started_on)
);
create index reading_logs_user on public.reading_logs (user_id, status);
create index reading_logs_work on public.reading_logs (work_id);

-- Un ejemplar es siempre de una edición concreta.
create table public.copies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  edition_id uuid not null references public.editions (id) on delete restrict,
  medium text not null check (medium in ('physical', 'digital')),
  condition text check (condition in ('new', 'very_good', 'good', 'fair', 'poor')),
  acquired_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index copies_user on public.copies (user_id);
create index copies_edition on public.copies (edition_id);

-- Las notas de un ejemplar son siempre privadas, aunque la colección se comparta.
create table public.copy_notes (
  copy_id uuid primary key references public.copies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  note text not null check (length(note) <= 1000)
);

create function private.check_copy_note_owner() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.copies c where c.id = new.copy_id and c.user_id = new.user_id) then
    raise exception 'la nota debe ser de quien posee el ejemplar' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger copy_notes_owner before insert or update on public.copy_notes
  for each row execute function private.check_copy_note_owner();

-- Querer adquirir no es poseer ni tener pendiente de leer.
create table public.wishlist_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete restrict,
  -- null: cualquier edición.
  edition_id uuid references public.editions (id) on delete set null,
  priority smallint check (priority between 1 and 3),
  visibility public.visibility not null default 'private',
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, work_id, edition_id)
);
create index wishlist_user on public.wishlist_entries (user_id);

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 100),
  description text not null default '' check (length(description) <= 1000),
  is_ranked boolean not null default false,
  visibility public.visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lists_owner on public.lists (owner_id);

create table public.list_items (
  list_id uuid not null references public.lists (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete restrict,
  position smallint not null check (position > 0),
  note text check (length(note) <= 500),
  primary key (list_id, work_id),
  unique (list_id, position)
);

-- Una reseña por persona y obra: valoración, texto o ambas.
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete restrict,
  -- De 0,5 a 5 en medios puntos.
  rating numeric(2, 1) check (rating between 0.5 and 5 and rating * 2 = trunc(rating * 2)),
  body text check (length(body) <= 10000),
  has_spoilers boolean not null default false,
  visibility public.visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (author_id, work_id),
  constraint review_has_content check (rating is not null or nullif(trim(body), '') is not null)
);
create index reviews_work on public.reviews (work_id) where visibility = 'public';

create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();
create trigger reading_logs_touch before update on public.reading_logs for each row execute function private.touch_updated_at();
create trigger copies_touch before update on public.copies for each row execute function private.touch_updated_at();
create trigger lists_touch before update on public.lists for each row execute function private.touch_updated_at();
create trigger reviews_touch before update on public.reviews for each row execute function private.touch_updated_at();
