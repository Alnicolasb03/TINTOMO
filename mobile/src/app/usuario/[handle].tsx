import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { CoverCredit } from '@/components/cover-credit';
import { LoadError } from '@/components/load-error';
import { NDivider, NSection } from '@/components/nocturne/n-controls';
import { NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { Avatar } from '@/components/ui/avatar';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import { MAX_FAVORITES, type ReadingList, type UserProfile } from '@/domain/social';
import { strings } from '@/i18n/es';
import { CONTENT_MAX_WIDTH, space } from '@/theme/tokens';

const text = strings.profile;

interface Loaded {
  profile: UserProfile;
  lists: ReadingList[];
  works: ReadonlyMap<string, Work>;
}

/**
 * El perfil de otra persona, tal como el servidor lo deja ver.
 *
 * Lo que aparece aquí ya ha pasado por RLS: un perfil privado no llega, y las favoritas o
 * las listas que no se comparten tampoco. La pantalla no filtra nada por su cuenta.
 *
 * No hay botón de seguir: el seguimiento no está hecho, y un botón que no se puede
 * comprobar no se pone.
 */
export default function UserProfileScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [loaded, setLoaded] = useState<Loaded | 'notFound' | null>(null);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async (): Promise<Loaded | 'notFound' | DataErrorKind> => {
    try {
      const client = supabase();
      const social = createSupabaseSocial(client);
      const profile = await social.profileByHandle(handle);
      if (!profile) return 'notFound';
      const lists = await social.listsOf(profile.id);
      const ids = [...new Set([...profile.favoriteWorkIds, ...lists.flatMap((list) => list.workIds)])];
      const works = ids.length === 0 ? [] : await createSupabaseCatalog(client).worksByIds(ids);
      return { profile, lists, works: new Map(works.map((work) => [work.id, work])) };
    } catch (caught) {
      return classifyError(caught).kind;
    }
  }, [handle]);

  useEffect(() => {
    let alive = true;
    void load().then((result) => {
      if (!alive) return;
      if (result === 'notFound') setLoaded('notFound');
      else if (typeof result === 'string') setError(result);
      else setLoaded(result);
    });
    return () => {
      alive = false;
    };
  }, [load, attempt]);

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
        <NNotice tone="info">{text.notFound}</NNotice>
      </NScreen>
    );
  }

  if (!loaded) {
    return (
      <NScreen back demo={false}>
        <NNotice tone="loading">{text.loading}</NNotice>
      </NScreen>
    );
  }

  const { profile, lists, works } = loaded;
  const favorites = profile.favoriteWorkIds.flatMap((id) => works.get(id) ?? []);
  const available = Math.min(width, CONTENT_MAX_WIDTH) - space[4] * 2;
  const coverWidth = Math.floor((available - space[2] * (MAX_FAVORITES - 1)) / MAX_FAVORITES);

  return (
    <NScreen back demo={false}>
      <View style={styles.identity}>
        <Avatar name={profile.displayName} ink={profile.ink} userId={profile.id} size={72} />
        <View style={styles.names}>
          <NText variant="screenTitle" accessibilityRole="header">
            {profile.displayName}
          </NText>
          <NText variant="label">@{profile.handle}</NText>
        </View>
      </View>
      {profile.bio.length > 0 ? <NText>{profile.bio}</NText> : null}

      <NSection title={text.favorites}>
        {favorites.length === 0 ? (
          <NText variant="meta">{text.noFavorites}</NText>
        ) : (
          <View style={styles.favorites}>
            {favorites.map((work, index) => (
              <NPress
                key={work.id}
                accessibilityRole="button"
                accessibilityLabel={`${index + 1}. ${work.title}`}
                onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
                style={[styles.favorite, { width: coverWidth }]}>
                <CoverArt work={work} width={coverWidth} showTitle={false} decorative />
                <NText variant="meta" numberOfLines={2} maxFontSizeMultiplier={1.1}>
                  {work.title}
                </NText>
              </NPress>
            ))}
          </View>
        )}
      </NSection>

      <NSection title={text.tabLists}>
        {lists.length === 0 ? <NText variant="meta">{text.noLists}</NText> : null}
        {lists.map((list, index) => (
          <View key={list.id}>
            {index > 0 ? <NDivider /> : null}
            <NPress
              accessibilityRole="button"
              accessibilityLabel={`${list.title}. ${strings.list.works(list.workIds.length)}`}
              onPress={() => router.push({ pathname: '/lista/[id]', params: { id: list.id } })}
              style={styles.list}>
              <NText variant="label">{list.title}</NText>
              <NText variant="meta">{strings.list.works(list.workIds.length)}</NText>
            </NPress>
          </View>
        ))}
      </NSection>

      <NText variant="meta">{strings.community.followPending}</NText>
      <CoverCredit works={favorites} />
    </NScreen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  names: { flex: 1, gap: space[1] },
  favorites: { flexDirection: 'row', gap: space[2] },
  favorite: { gap: space[1] },
  list: { gap: space[1], paddingVertical: space[2] },
});
