import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Work } from '@/domain/catalog';
import type { ReadingLog } from '@/domain/library';
import { createSupabaseCatalog, createSupabaseReadings } from '@/data/repositories/supabase';
import type { ReadingLogInput } from '@/data/repositories/types';
import { isSupabaseConfigured, supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import { useAuth } from '@/state/auth';

/**
 * Mis lecturas de la cuenta, compartidas por Biblioteca, Añadir y Editar.
 * Los datos solo cambian con lo que devuelve el servidor: nunca se da por guardado algo que
 * no ha confirmado, y si falla no se sustituye por la demo.
 * Cada carga lleva el id de su dueño: al cambiar de cuenta, lo de la anterior no se muestra.
 */
type Phase = 'idle' | 'loading' | 'ready' | 'error';

export type SaveResult = { ok: true; log: ReadingLog } | { ok: false; kind: DataErrorKind };

export type RemoveResult = { ok: true; removed: number } | { ok: false; kind: DataErrorKind };

interface Snapshot {
  owner: string;
  phase: 'loading' | 'ready' | 'error';
  error: DataErrorKind | null;
  logs: readonly ReadingLog[];
  works: ReadonlyMap<string, Work>;
}

interface MyReadingsValue {
  phase: Phase;
  error: DataErrorKind | null;
  logs: readonly ReadingLog[];
  works: ReadonlyMap<string, Work>;
  reload(): Promise<void>;
  save(input: ReadingLogInput): Promise<SaveResult>;
  remove(workId: string): Promise<RemoveResult>;
  catalog(): Promise<{ ok: true; works: Work[] } | { ok: false; kind: DataErrorKind }>;
}

const NO_WORKS: ReadonlyMap<string, Work> = new Map();

/** Carga pura: no toca el estado de React; quien la llama decide qué hacer con el resultado. */
async function loadSnapshot(who: string): Promise<Snapshot> {
  try {
    const client = supabase();
    const mine = await createSupabaseReadings(client).myReadingLogs();
    const found = await createSupabaseCatalog(client).worksByIds([...new Set(mine.map((log) => log.workId))]);
    return { owner: who, phase: 'ready', error: null, logs: mine, works: new Map(found.map((work) => [work.id, work])) };
  } catch (caught) {
    return { owner: who, phase: 'error', error: classifyError(caught).kind, logs: [], works: NO_WORKS };
  }
}
const MyReadingsContext = createContext<MyReadingsValue | null>(null);

export function MyReadingsProvider({ children }: { children: ReactNode }) {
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
    (next: Snapshot) => {
      if (next.error) fail(next.error);
      setSnapshot(next);
    },
    [fail],
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !owner) return;
    let alive = true;
    // Solo se aplica si sigue siendo la misma cuenta cuando llega la respuesta.
    loadSnapshot(owner).then((next) => alive && apply(next)).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [owner, apply]);

  const reload = useCallback(async () => {
    if (!owner) return;
    setSnapshot((previous) => ({ owner, phase: 'loading', error: null, logs: previous?.logs ?? [], works: previous?.works ?? NO_WORKS }));
    apply(await loadSnapshot(owner));
  }, [owner, apply]);

  const save = useCallback(
    async (input: ReadingLogInput): Promise<SaveResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        const client = supabase();
        const log = await createSupabaseReadings(client).saveReadingLog(input);
        const known = current?.works ?? NO_WORKS;
        const [work] = known.has(log.workId) ? [] : await createSupabaseCatalog(client).worksByIds([log.workId]);
        setSnapshot((previous) => {
          const base = previous && previous.owner === owner ? previous : { owner, phase: 'ready' as const, error: null, logs: [], works: NO_WORKS };
          const works = work ? new Map(base.works).set(work.id, work) : base.works;
          return { ...base, phase: 'ready', error: null, works, logs: [log, ...base.logs.filter((item) => item.workId !== log.workId)] };
        });
        return { ok: true, log };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, current, fail],
  );

  /** Quita la lectura de la cuenta. Solo se da por hecha si el servidor borró filas. */
  const remove = useCallback(
    async (workId: string): Promise<RemoveResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        const removed = await createSupabaseReadings(supabase()).removeReadingLogs(workId);
        setSnapshot((previous) =>
          previous && previous.owner === owner
            ? { ...previous, logs: previous.logs.filter((log) => log.workId !== workId) }
            : previous,
        );
        return { ok: true, removed };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail],
  );

  const catalog = useCallback(async () => {
    try {
      return { ok: true as const, works: await createSupabaseCatalog(supabase()).listWorks() };
    } catch (caught) {
      return { ok: false as const, kind: fail(classifyError(caught).kind) };
    }
  }, [fail]);

  const value = useMemo<MyReadingsValue>(
    () => ({
      phase: owner ? (current?.phase ?? 'loading') : 'idle',
      error: current?.error ?? null,
      logs: current?.logs ?? [],
      works: current?.works ?? NO_WORKS,
      reload,
      save,
      remove,
      catalog,
    }),
    [owner, current, reload, save, remove, catalog],
  );
  return <MyReadingsContext.Provider value={value}>{children}</MyReadingsContext.Provider>;
}

export function useMyReadings(): MyReadingsValue {
  const value = useContext(MyReadingsContext);
  if (!value) throw new Error('useMyReadings fuera de MyReadingsProvider');
  return value;
}
