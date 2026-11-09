-- TINTOMO · DATA-01 · 0600 recomendaciones (solo estructura)
-- No hay algoritmo. Estas tablas permiten guardar recomendaciones calculadas en el servidor
-- con sus motivos, para poder explicarlas, y el consentimiento de cada persona.

-- Qué datos personales acepta cada persona que se usen para recomendarle. Todo empieza desactivado.
create table public.recommendation_consents (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  use_reading_history boolean not null default false,
  use_ratings boolean not null default false,
  use_favorites boolean not null default false,
  -- Usar lo que hacen las personas que sigue (solo su contenido visible para quien recibe).
  use_followed_activity boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete cascade,
  score real not null check (score >= 0),
  algorithm_version text not null,
  generated_at timestamptz not null default now(),
  expires_at timestamptz,
  dismissed_at timestamptz,
  unique (user_id, work_id, algorithm_version)
);
create index recommendations_user on public.recommendations (user_id, score desc) where dismissed_at is null;

-- Por qué se recomienda: término compartido, autoría, obra relacionada o valoración afín.
create table public.recommendation_reasons (
  id uuid primary key default gen_random_uuid(),
  recommendation_id uuid not null references public.recommendations (id) on delete cascade,
  kind text not null check (kind in ('shared_term', 'shared_creator', 'related_work', 'similar_readers', 'followed_rated')),
  term_id uuid references public.taxonomy_terms (id) on delete cascade,
  person_id uuid references public.people (id) on delete cascade,
  related_work_id uuid references public.works (id) on delete cascade,
  weight real not null default 1,
  -- Las afinidades entre personas se explican de forma agregada: nunca nombran a nadie.
  constraint reason_target check (
    (kind = 'shared_term' and term_id is not null)
    or (kind = 'shared_creator' and person_id is not null)
    or (kind in ('related_work', 'followed_rated') and related_work_id is not null)
    or (kind = 'similar_readers' and num_nonnulls(term_id, person_id, related_work_id) = 0)
  )
);
create index recommendation_reasons_rec on public.recommendation_reasons (recommendation_id);
