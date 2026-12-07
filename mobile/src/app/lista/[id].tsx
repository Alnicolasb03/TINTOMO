import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { LoadError } from '@/components/load-error';
import { CoverCredit } from '@/components/cover-credit';
import { NChips, NDivider, NSection } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import { matchesQuery } from '@/domain/search';
import type { ReadingList } from '@/domain/social';
import { SELECTABLE_VISIBILITY, type Visibility } from '@/domain/visibility';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { socialChanged } from '@/state/social-revision';
import { space } from '@/theme/tokens';

const text = strings.list;

const VISIBILITIES: readonly { value: Visibility; label: string }[] = SELECTABLE_VISIBILITY.map((value) => ({
  value,
  label: strings.profile.visibility[value],
}));

interface Loaded {
  list: ReadingList;
  works: ReadonlyMap<string, Work>;
  mine: boolean;
}

/**
 * Una lista de lectura real. Quien la ve, la lee; quien es su dueño, la cambia.
 *
 * Las obras van en el orden en que se añadieron y no se reordenan: mover una exigiría
 * cambiar varias posiciones a la vez, y el índice único de `list_items` no lo permite sin
 * una transacción en el servidor. Está dicho en pantalla, no escondido.
 */
export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { userId, status } = useAuth();
  const [loaded, setLoaded] = useState<Loaded | 'notFound' | null>(null);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<{ title: string; description: string; visibility: Visibility } | null>(null);
  const [drafted, setDrafted] = useState<ReadingList | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [catalog, setCatalog] = useState<Work[] | null>(null);
  const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async (): Promise<Loaded | 'notFound' | DataErrorKind> => {
    try {
      const client = supabase();
      const list = await createSupabaseSocial(client).listById(id);
      if (!list) return 'notFound';
      const works = list.workIds.length === 0 ? [] : await createSupabaseCatalog(client).worksByIds(list.workIds);
      return {
        list,
        works: new Map(works.map((work) => [work.id, work])),
        mine: status === 'signedIn' && list.ownerId === userId,
      };
    } catch (caught) {
      return classifyError(caught).kind;
    }
  }, [id, status, userId]);

  const apply = useCallback((result: Loaded | 'notFound' | DataErrorKind) => {
    if (result === 'notFound') setLoaded('notFound');
    else if (typeof result === 'string') setError(result);
    else {
      setLoaded(result);
      setError(null);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    void load().then((result) => alive && apply(result));
    return () => {
      alive = false;
    };
  }, [load, apply, attempt]);

  useEffect(() => {
    if (!picking || catalog) return;
    let alive = true;
    createSupabaseCatalog(supabase())
      .listWorks()
      .then((works) => alive && setCatalog(works))
      .catch((caught) => alive && setProblem(strings.errors[classifyError(caught).kind] ?? strings.errors.unknown));
    return () => {
      alive = false;
    };
  }, [picking, catalog]);

  const list = loaded !== null && loaded !== 'notFound' ? loaded.list : null;
  // El borrador nace de la lista cargada y se rehace cuando el servidor devuelve otra.
  if (list && drafted !== list) {
    setDrafted(list);
    setDraft({ title: list.title, description: list.description, visibility: list.visibility });
  }

  if (error) {
    return (
      <NScreen back demo={false}>
        <LoadError
          kind={error}
          onRetry={() => {
            setError(null);
            setLoaded(null);
            setAttempt((n) => n + 1);
          }}
        />
      </NScreen>
    );
  }

  if (loaded === 'notFound') {
    return (
      <NScreen back demo={false}>
        <NNotice tone="info">{text.unavailable}</NNotice>
      </NScreen>
    );
  }

  if (!loaded || !draft) {
    return (
      <NScreen back demo={false}>
        <NNotice tone="loading">{text.loading}</NNotice>
      </NScreen>
    );
  }

  const { works, mine } = loaded;
  const current = loaded.list;
  const dirty =
    draft.title.trim() !== current.title ||
    draft.description !== current.description ||
    draft.visibility !== current.visibility;

  const act = async (action: () => Promise<unknown>, message: string) => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    setDone(null);
    try {
      await action();
      socialChanged();
      apply(await load());
      setDone(message);
    } catch (caught) {
      setProblem(strings.errors[classifyError(caught).kind] ?? strings.errors.unknown);
    } finally {
      setBusy(false);
    }
  };

  const social = () => createSupabaseSocial(supabase());

  const save = () => {
    if (draft.title.trim().length === 0) return setProblem(strings.community.titleEmpty);
    return act(
      () => social().saveList(current.id, { ...draft, title: draft.title.trim() }),
      text.saved,
    );
  };

  const candidates = (catalog ?? []).filter(
    (work) => !current.workIds.includes(work.id) && matchesQuery(work, query),
  );
  const chosen = current.workIds.flatMap((workId) => works.get(workId) ?? []);

  return (
    <NScreen back title={current.title} demo={false}>
      {current.description.length > 0 ? <NText>{current.description}</NText> : null}
      <NText variant="meta">
        {text.works(current.workIds.length)} · {strings.profile.visibility[current.visibility]}
      </NText>

      <NSection title={text.works(current.workIds.length)} caption={mine ? text.ordered : undefined}>
        {current.workIds.length === 0 ? <NText variant="meta">{text.empty}</NText> : null}
        {chosen.map((work, index) => (
          <View key={work.id}>
            {index > 0 ? <NDivider /> : null}
            <View style={styles.row}>
              <NPress
                accessibilityRole="button"
                accessibilityLabel={`${work.title}. ${work.creators.join(', ')}`}
                onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
                style={styles.work}>
                <CoverArt work={work} width={40} showTitle={false} decorative />
                <View style={styles.grow}>
                  <NText numberOfLines={2}>{work.title}</NText>
                  <NText variant="meta" numberOfLines={1}>
                    {work.creators.join(', ')}
                  </NText>
                </View>
              </NPress>
              {mine ? (
                <NButton
                  label="×"
                  variant="secondary"
                  accessibilityLabel={text.takeOut(work.title)}
                  disabled={busy}
                  onPress={() => act(() => social().removeFromList(current.id, work.id), text.saved)}
                />
              ) : null}
            </View>
          </View>
        ))}
      </NSection>

      {mine ? (
        <>
          {picking ? (
            <NSection title={text.addWorks}>
              <NField
                label={text.searchWorks}
                value={query}
                onChangeText={setQuery}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {!catalog ? <NNotice tone="loading">{strings.explore.loading}</NNotice> : null}
              {candidates.slice(0, 12).map((work) => (
                <NPress
                  key={work.id}
                  accessibilityRole="button"
                  accessibilityLabel={text.add(work.title)}
                  disabled={busy}
                  onPress={() => act(() => social().addToList(current.id, work.id), text.saved)}
                  style={styles.work}>
                  <CoverArt work={work} width={36} showTitle={false} decorative />
                  <NText style={styles.grow} numberOfLines={1}>
                    {work.title}
                  </NText>
                </NPress>
              ))}
              <NButton label={text.done} variant="secondary" onPress={() => setPicking(false)} />
            </NSection>
          ) : (
            <NButton label={text.addWorks} variant="secondary" onPress={() => setPicking(true)} />
          )}

          <NSection title={text.edit}>
            <NField
              label={strings.community.listTitle}
              value={draft.title}
              onChangeText={(title) => setDraft({ ...draft, title })}
              maxLength={100}
            />
            <NField
              label={strings.community.listDescription}
              value={draft.description}
              onChangeText={(description) => setDraft({ ...draft, description })}
              multiline
              maxLength={1000}
            />
            <NText variant="label">{strings.visibility.label}</NText>
            <NChips
              options={VISIBILITIES}
              value={draft.visibility}
              onChange={(visibility) => setDraft({ ...draft, visibility })}
              layout="wrap"
            />
            <NButton
              label={busy ? text.saving : text.save}
              busy={busy}
              disabled={!dirty}
              onPress={save}
            />
          </NSection>

          {confirming ? (
            <View style={styles.confirm}>
              <NNotice tone="error">{text.confirmRemove}</NNotice>
              <NButton
                label={text.remove}
                onPress={() =>
                  act(async () => {
                    await social().removeList(current.id);
                    router.back();
                  }, text.removed)
                }
              />
              <NButton label={text.cancel} variant="secondary" onPress={() => setConfirming(false)} />
            </View>
          ) : (
            <NButton label={text.remove} variant="secondary" onPress={() => setConfirming(true)} />
          )}
        </>
      ) : null}

      {problem ? <NNotice tone="error">{problem}</NNotice> : null}
      {done ? <NNotice tone="success">{done}</NNotice> : null}
      <CoverCredit works={chosen} />
    </NScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  work: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] },
  grow: { flex: 1, gap: space[1] },
  confirm: { gap: space[3] },
});
