import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { createSupabaseCatalog, createSupabaseProfile } from '@/data/repositories/supabase';
import type { ProfileInput, ProfileStats } from '@/data/repositories/types';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import type { UserProfile } from '@/domain/social';
import { useAuth } from '@/state/auth';

/**
 * El perfil de la cuenta: identidad, privacidad, cinco favoritas y cifras de lectura.
 *
 * Mismo criterio que Mis lecturas y Mi colección: solo se muestra lo que el servidor
 * confirma, un fallo nunca se sustituye por la demo, y cada carga lleva el id de su
 * dueño para que la respuesta de una cuenta no se pinte en otra.
 */
type Phase = 'idle' | 'loading' | 'ready' | 'error';

export type ProfileResult = { ok: true; profile: UserProfile } | { ok: false; kind: DataErrorKind };
export type FavoritesResult = { ok: true; workIds: readonly string[] } | { ok: false; kind: DataErrorKind };

interface Snapshot {
  owner: string;
  phase: 'loading' | 'ready' | 'error';
  error: DataErrorKind | null;
  profile: UserProfile | null;
  stats: ProfileStats | null;
  /** Las obras favoritas, para poder nombrarlas y enseñar su portada. */
  works: ReadonlyMap<string, Work>;
}

interface MyProfileValue {
  phase: Phase;
  error: DataErrorKind | null;
  profile: UserProfile | null;
  stats: ProfileStats | null;
  works: ReadonlyMap<string, Work>;
  reload(): Promise<void>;
  save(input: ProfileInput): Promise<ProfileResult>;
  setFavorites(workIds: readonly string[]): Promise<FavoritesResult>;
}

const NO_WORKS: ReadonlyMap<string, Work> = new Map();

/** Carga pura: no toca el estado de React. */
async function loadSnapshot(who: string): Promise<Snapshot> {
  try {
    const client = supabase();
    const profiles = createSupabaseProfile(client);
    const [profile, stats] = await Promise.all([profiles.myProfile(), profiles.myStats()]);
    const works = await createSupabaseCatalog(client).worksByIds(profile.favoriteWorkIds);
    return {
      owner: who,
      phase: 'ready',
      error: null,
      profile,
      stats,
      works: new Map(works.map((work) => [work.id, work])),
    };
  } catch (caught) {
    return {
      owner: who,
      phase: 'error',
      error: classifyError(caught).kind,
      profile: null,
      stats: null,
      works: NO_WORKS,
    };
  }
}

const MyProfileContext = createContext<MyProfileValue | null>(null);

export function MyProfileProvider({ children }: { children: ReactNode }) {
  const { status, userId, reportExpired } = useAuth();
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const owner = status === 'signedIn' ? userId : null;
  const current = snapshot && snapshot.owner === owner ? snapshot : null;

  const fail = useCallback(
    (kind: DataErrorKind) => {
      if (kind === 'expired') reportExpired();
      return kind;
    },
    [reportExpired],
  );

  const apply = useCallback(
    (loaded: Snapshot) => {
      setSnapshot((previous) => (loaded.owner === owner ? loaded : previous));
      if (loaded.error) fail(loaded.error);
    },
    [owner, fail],
  );

  useEffect(() => {
    if (!owner) return;
    let alive = true;
    loadSnapshot(owner)
      .then((loaded) => alive && apply(loaded))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [owner, apply]);

  const reload = useCallback(async () => {
    if (!owner) return;
    setSnapshot((previous) => ({
      owner,
      phase: 'loading',
      error: null,
      profile: previous?.profile ?? null,
      stats: previous?.stats ?? null,
      works: previous?.works ?? NO_WORKS,
    }));
    apply(await loadSnapshot(owner));
  }, [owner, apply]);

  const save = useCallback(
    async (input: ProfileInput): Promise<ProfileResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        const profile = await createSupabaseProfile(supabase()).saveProfile(input);
        setSnapshot((previous) =>
          previous && previous.owner === owner ? { ...previous, phase: 'ready', error: null, profile } : previous,
        );
        return { ok: true, profile };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail],
  );

  /** Guarda la lista entera de favoritas y recarga, porque cambian las obras que hay que nombrar. */
  const setFavorites = useCallback(
    async (workIds: readonly string[]): Promise<FavoritesResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        const saved = await createSupabaseProfile(supabase()).setFavorites(workIds);
        await reload();
        return { ok: true, workIds: saved };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail, reload],
  );

  const value = useMemo<MyProfileValue>(
    () => ({
      phase: owner ? (current?.phase ?? 'loading') : 'idle',
      error: current?.error ?? null,
      profile: current?.profile ?? null,
      stats: current?.stats ?? null,
      works: current?.works ?? NO_WORKS,
      reload,
      save,
      setFavorites,
    }),
    [owner, current, reload, save, setFavorites],
  );
  return <MyProfileContext.Provider value={value}>{children}</MyProfileContext.Provider>;
}

export function useMyProfile(): MyProfileValue {
  const value = useContext(MyProfileContext);
  if (!value) throw new Error('useMyProfile fuera de MyProfileProvider');
  return value;
}
