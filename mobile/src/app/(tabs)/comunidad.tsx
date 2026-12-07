import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NDivider, NSection, NTabs } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { Avatar } from '@/components/ui/avatar';
import { LoadError } from '@/components/load-error';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import type { ReviewWithAuthor } from '@/data/repositories/types';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import type { ReadingList } from '@/domain/social';
import { strings } from '@/i18n/es';
import { decimal } from '@/i18n/format';
import { useAuth } from '@/state/auth';
import { useSocialRevision } from '@/state/social-revision';
import { space } from '@/theme/tokens';

const text = strings.community;

type Tab = 'public' | 'mine';

interface Loaded {
  lists: ReadingList[];
  reviews: ReviewWithAuthor[];
  mine: ReadingList[];
  works: ReadonlyMap<string, Work>;
}

/**
 * Comunidad sobre datos reales: lo que las cuentas publican, y tus propias listas.
 *
 * No hay muro de actividad ni seguimiento. Lo que hay son dos cosas comprobables: lo que
 * alguien ha hecho público y lo que es tuyo. Cuando haya seguimiento, se dirá qué enseña.
 */
export default function CommunityScreen() {
  const router = useRouter();
  const { status } = useAuth();
  const revision = useSocialRevision();
  const [view, setView] = useState<Tab>('public');
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const load = useCallback(async (): Promise<Loaded | DataErrorKind> => {
    try {
      const client = supabase();
      const social = createSupabaseSocial(client);
      const [lists, reviews, mine] = await Promise.all([
        social.publicLists(),
        social.publicReviews(),
        status === 'signedIn' ? social.myLists() : Promise.resolve([] as ReadingList[]),
      ]);
      const ids = [...new Set([...lists, ...mine].flatMap((list) => list.workIds))];
      const works = ids.length === 0 ? [] : await createSupabaseCatalog(client).worksByIds(ids);
      return { lists, reviews, mine, works: new Map(works.map((work) => [work.id, work])) };
    } catch (caught) {
      return classifyError(caught).kind;
    }
  }, [status]);

  const refresh = useCallback(async () => {
    const result = await load();
    if (typeof result === 'string') setError(result);
    else {
      setLoaded(result);
      setError(null);
    }
  }, [load]);

  useEffect(() => {
    let alive = true;
    void load().then((result) => {
      if (!alive) return;
      if (typeof result === 'string') setError(result);
      else setLoaded(result);
    });
    return () => {
      alive = false;
    };
    // `revision` cambia al escribir en otra pantalla: volver aquí debe traer lo de ahora.
  }, [load, revision]);

  const create = async () => {
    if (creating) return;
    if (title.trim().length === 0) return setProblem(text.titleEmpty);
    setCreating(true);
    setProblem(null);
    try {
      const list = await createSupabaseSocial(supabase()).createList({
        title: title.trim(),
        description: '',
        visibility: 'private',
      });
      setTitle('');
      await refresh();
      router.push({ pathname: '/lista/[id]', params: { id: list.id } });
    } catch (caught) {
      setProblem(strings.errors[classifyError(caught).kind] ?? strings.errors.unknown);
    } finally {
      setCreating(false);
    }
  };

  const open = (id: string) => router.push({ pathname: '/lista/[id]', params: { id } });

  return (
    <NScreen title={text.title} demo={false}>
      <NText variant="meta">{text.intro}</NText>
      <NTabs
        options={[
          { value: 'public', label: text.publicTab },
          { value: 'mine', label: text.mine },
        ]}
        value={view}
        onChange={setView}
      />

      {error ? (
        <LoadError
          kind={error}
          onRetry={() => {
            setError(null);
            setLoaded(null);
            void refresh();
          }}
        />
      ) : null}
      {!loaded && !error ? <NNotice tone="loading">{text.loading}</NNotice> : null}

      {loaded && view === 'public' ? (
        <>
          <NSection title={text.lists}>
            {loaded.lists.length === 0 ? <NText variant="meta">{text.noPublicLists}</NText> : null}
            {loaded.lists.map((list, index) => (
              <View key={list.id}>
                {index > 0 ? <NDivider /> : null}
                <ListRow list={list} onPress={() => open(list.id)} />
              </View>
            ))}
          </NSection>

          <NSection title={text.reviews}>
            {loaded.reviews.length === 0 ? <NText variant="meta">{text.noPublicReviews}</NText> : null}
            {loaded.reviews.map(({ review, author }, index) => (
              <View key={review.id}>
                {index > 0 ? <NDivider /> : null}
                <NPress
                  accessibilityRole="button"
                  accessibilityLabel={`${author?.displayName ?? '—'}: ${strings.profile.reviewOf(
                    loaded.works.get(review.workId)?.title ?? review.workId,
                  )}`}
                  onPress={() => router.push({ pathname: '/obra/[id]', params: { id: review.workId } })}
                  style={styles.row}>
                  {author ? <Avatar name={author.displayName} ink={author.ink} userId={author.id} size={36} /> : null}
                  <View style={styles.grow}>
                    <NText variant="label">{author?.displayName ?? '—'}</NText>
                    <NText variant="meta">
                      {review.rating === null ? text.reviews : strings.rating(decimal(review.rating))}
                    </NText>
                    {review.body.length > 0 && !review.hasSpoilers ? (
                      <NText numberOfLines={2}>{review.body}</NText>
                    ) : null}
                    {review.hasSpoilers ? <NText variant="meta">{strings.spoiler.badge}</NText> : null}
                  </View>
                </NPress>
              </View>
            ))}
          </NSection>
        </>
      ) : null}

      {loaded && view === 'mine' ? (
        status === 'signedIn' ? (
          <NSection title={text.mine}>
            {loaded.mine.length === 0 ? <NText variant="meta">{text.noLists}</NText> : null}
            {loaded.mine.map((list, index) => (
              <View key={list.id}>
                {index > 0 ? <NDivider /> : null}
                <ListRow list={list} onPress={() => open(list.id)} />
              </View>
            ))}
            <NDivider />
            <NField label={text.listTitle} value={title} onChangeText={setTitle} maxLength={100} />
            {problem ? <NNotice tone="error">{problem}</NNotice> : null}
            <NButton
              label={creating ? text.creating : text.createList}
              busy={creating}
              disabled={title.trim().length === 0}
              onPress={create}
            />
          </NSection>
        ) : (
          <View style={styles.invite}>
            <NNotice tone="info">{text.signInPrompt}</NNotice>
            <NButton label={strings.profile.signInAction} variant="secondary" onPress={() => router.push('/cuenta')} />
          </View>
        )
      ) : null}

      <NText variant="meta">{text.followPending}</NText>
    </NScreen>
  );
}

function ListRow({ list, onPress }: { list: ReadingList; onPress(): void }) {
  return (
    <NPress
      accessibilityRole="button"
      accessibilityLabel={`${list.title}. ${strings.list.works(list.workIds.length)}. ${strings.profile.visibility[list.visibility]}`}
      onPress={onPress}
      style={styles.row}>
      <View style={styles.grow}>
        <NText variant="label">{list.title}</NText>
        <NText variant="meta">
          {strings.list.works(list.workIds.length)} · {strings.profile.visibility[list.visibility]}
        </NText>
      </View>
    </NPress>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] },
  grow: { flex: 1, gap: space[1] },
  invite: { gap: space[3] },
});
