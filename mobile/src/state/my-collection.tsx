import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Edition, Work } from '@/domain/catalog';
import type { Copy, WishlistEntry } from '@/domain/library';
import { createSupabaseCatalog, createSupabaseCollection } from '@/data/repositories/supabase';
import type { CopyInput } from '@/data/repositories/types';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import { useAuth } from '@/state/auth';

/**
 * Mi colección y Deseados de la cuenta, compartidos por Biblioteca y sus pantallas de edición.
 * Mismo criterio que Mis lecturas: solo se muestra lo que el servidor confirma, un fallo nunca
 * se sustituye por la demo, y cada carga lleva el id de su dueño para no mezclar cuentas.
 *
 * Ejemplares y deseos son independientes entre sí y de las lecturas: tener una obra no es
 * haberla leído, y desearla no es ninguna de las dos cosas.
 */
type Phase = 'idle' | 'loading' | 'ready' | 'error';

export type CopyResult = { ok: true; copy: Copy } | { ok: false; kind: DataErrorKind };
export type WishResult = { ok: true; entry: WishlistEntry } | { ok: false; kind: DataErrorKind };
export type DropResult = { ok: true } | { ok: false; kind: DataErrorKind };

interface Snapshot {
  owner: string;
  phase: 'loading' | 'ready' | 'error';
  error: DataErrorKind | null;
  copies: readonly Copy[];
  wishlist: readonly WishlistEntry[];
  editions: ReadonlyMap<string, Edition>;
  works: ReadonlyMap<string, Work>;
}

interface MyCollectionValue {
  phase: Phase;
  error: DataErrorKind | null;
  copies: readonly Copy[];
  wishlist: readonly WishlistEntry[];
  editions: ReadonlyMap<string, Edition>;
  works: ReadonlyMap<string, Work>;
  reload(): Promise<void>;
  saveCopy(input: CopyInput): Promise<CopyResult>;
  removeCopy(id: string): Promise<DropResult>;
  addWish(workId: string, editionId: string | null): Promise<WishResult>;
  removeWish(id: string): Promise<DropResult>;
  editionsOf(workId: string): Promise<{ ok: true; editions: Edition[] } | { ok: false; kind: DataErrorKind }>;
}

const NO_EDITIONS: ReadonlyMap<string, Edition> = new Map();
const NO_WORKS: ReadonlyMap<string, Work> = new Map();

/**
 * Carga pura: no toca el estado de React. Trae ejemplares y deseos, y después las ediciones y
 * obras que hacen falta para poder nombrarlos.
 */
async function loadSnapshot(who: string): Promise<Snapshot> {
  try {
    const client = supabase();
    const collection = createSupabaseCollection(client);
    const catalog = createSupabaseCatalog(client);
    const [copies, wishlist] = await Promise.all([collection.myCopies(), collection.myWishlist()]);

    const editionIds = new Set<string>();
    for (const copy of copies) editionIds.add(copy.editionId);
    for (const entry of wishlist) if (entry.editionId) editionIds.add(entry.editionId);
    const editions = await catalog.editionsByIds([...editionIds]);

    const workIds = new Set<string>();
    for (const entry of wishlist) workIds.add(entry.workId);
    for (const edition of editions) for (const id of edition.workIds) workIds.add(id);
    const works = await catalog.worksByIds([...workIds]);

    return {
      owner: who,
      phase: 'ready',
      error: null,
      copies,
      wishlist,
      editions: new Map(editions.map((edition) => [edition.id, edition])),
      works: new Map(works.map((work) => [work.id, work])),
    };
  } catch (caught) {
    return {
      owner: who,
      phase: 'error',
      error: classifyError(caught).kind,
      copies: [],
      wishlist: [],
      editions: NO_EDITIONS,
      works: NO_WORKS,
    };
  }
}

const MyCollectionContext = createContext<MyCollectionValue | null>(null);

export function MyCollectionProvider({ children }: { children: ReactNode }) {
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

  // El estado solo cambia en el `.then`, nunca dentro del efecto: así no hay cambios de estado
  // síncronos al renderizar, y una respuesta de otra cuenta se descarta.
  useEffect(() => {
    if (!owner) return;
    let alive = true;
    // Solo se aplica si sigue siendo la misma cuenta cuando llega la respuesta.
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
      copies: previous?.copies ?? [],
      wishlist: previous?.wishlist ?? [],
      editions: previous?.editions ?? NO_EDITIONS,
      works: previous?.works ?? NO_WORKS,
    }));
    apply(await loadSnapshot(owner));
  }, [owner, apply]);

  const saveCopy = useCallback(
    async (input: CopyInput): Promise<CopyResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        const copy = await createSupabaseCollection(supabase()).saveCopy(input);
        await reload();
        return { ok: true, copy };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail, reload],
  );

  const removeCopy = useCallback(
    async (id: string): Promise<DropResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        await createSupabaseCollection(supabase()).removeCopy(id);
        setSnapshot((previous) =>
          previous && previous.owner === owner
            ? { ...previous, copies: previous.copies.filter((copy) => copy.id !== id) }
            : previous,
        );
        return { ok: true };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail],
  );

  const addWish = useCallback(
    async (workId: string, editionId: string | null): Promise<WishResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        const entry = await createSupabaseCollection(supabase()).addWishlistEntry(workId, editionId);
        await reload();
        return { ok: true, entry };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail, reload],
  );

  const removeWish = useCallback(
    async (id: string): Promise<DropResult> => {
      if (!owner) return { ok: false, kind: 'expired' };
      try {
        await createSupabaseCollection(supabase()).removeWishlistEntry(id);
        setSnapshot((previous) =>
          previous && previous.owner === owner
            ? { ...previous, wishlist: previous.wishlist.filter((entry) => entry.id !== id) }
            : previous,
        );
        return { ok: true };
      } catch (caught) {
        return { ok: false, kind: fail(classifyError(caught).kind) };
      }
    },
    [owner, fail],
  );

  /** Las ediciones publicadas de una obra, para elegir cuál se tiene o cuál se desea. */
  const editionsOf = useCallback(
    async (workId: string) => {
      try {
        return { ok: true as const, editions: await createSupabaseCatalog(supabase()).editionsOfWork(workId) };
      } catch (caught) {
        return { ok: false as const, kind: fail(classifyError(caught).kind) };
      }
    },
    [fail],
  );

  const value = useMemo<MyCollectionValue>(
    () => ({
      phase: owner ? (current?.phase ?? 'loading') : 'idle',
      error: current?.error ?? null,
      copies: current?.copies ?? [],
      wishlist: current?.wishlist ?? [],
      editions: current?.editions ?? NO_EDITIONS,
      works: current?.works ?? NO_WORKS,
      reload,
      saveCopy,
      removeCopy,
      addWish,
      removeWish,
      editionsOf,
    }),
    [owner, current, reload, saveCopy, removeCopy, addWish, removeWish, editionsOf],
  );
  return <MyCollectionContext.Provider value={value}>{children}</MyCollectionContext.Provider>;
}

export function useMyCollection(): MyCollectionValue {
  const value = useContext(MyCollectionContext);
  if (!value) throw new Error('useMyCollection fuera de MyCollectionProvider');
  return value;
}
