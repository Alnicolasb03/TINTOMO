import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { NChips, NDivider, NSection } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { Avatar } from '@/components/ui/avatar';
import { createSupabaseCatalog } from '@/data/repositories/supabase';
import type { ProfileInput } from '@/data/repositories/types';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import type { UserProfile } from '@/domain/social';
import { matchesQuery } from '@/domain/search';
import { MAX_FAVORITES } from '@/domain/social';
import type { Visibility } from '@/domain/visibility';
import { strings } from '@/i18n/es';
import { useMyProfile } from '@/state/my-profile';
import { nocturne } from '@/theme/nocturne';
import { color, space, TOUCH_TARGET, type InkName } from '@/theme/tokens';

const text = strings.editProfile;
const INKS: readonly InkName[] = ['yellow', 'cyan', 'magenta'];
const HANDLE = /^[a-z0-9_]{3,30}$/;
const BIO_MAX = 300;
const VISIBILITIES: readonly { value: Visibility; label: string }[] = [
  { value: 'public', label: strings.profile.visibility.public },
  { value: 'followers', label: strings.profile.visibility.followers },
  { value: 'private', label: strings.profile.visibility.private },
];

/** Lo que se está editando, antes de guardarlo. */
interface Draft {
  displayName: string;
  handle: string;
  bio: string;
  ink: InkName;
  showHeader: boolean;
  isPublic: boolean;
  favoritesVisibility: Visibility;
  collectionVisibility: Visibility;
}

/**
 * Editar el perfil propio contra Supabase.
 *
 * Escribir en un campo no guarda nada: se guarda con el botón, y solo se mandan las
 * columnas que han cambiado. Las favoritas son aparte, porque el servidor las reescribe
 * enteras en una transacción con `set_favorite_works`.
 */
export default function EditProfileScreen() {
  const { phase, error, profile, works, save, setFavorites } = useMyProfile();
  const [draft, setDraft] = useState<Draft | null>(null);
  /** De qué perfil salió el borrador: así se rehace cuando el servidor devuelve otro. */
  const [drafted, setDrafted] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<DataErrorKind | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // El borrador nace del perfil cargado y se rehace cuando llega uno nuevo del servidor,
  // que es justo lo que pasa tras guardar. Se ajusta al renderizar, no en un efecto: así
  // no hay un primer dibujado con el borrador viejo.
  if (profile && drafted !== profile) {
    setDrafted(profile);
    setDraft({
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      ink: profile.ink,
      showHeader: profile.showHeader,
      isPublic: profile.isPublic,
      favoritesVisibility: profile.favoritesVisibility,
      collectionVisibility: profile.collectionVisibility,
    });
  }

  const change = useCallback((patch: Partial<Draft>) => {
    setDraft((previous) => (previous ? { ...previous, ...patch } : previous));
    setSaved(false);
    setProblem(null);
    setSaveError(null);
  }, []);

  /** Solo lo que de verdad ha cambiado: un update vacío no se manda. */
  const changes = useMemo<ProfileInput>(() => {
    if (!profile || !draft) return {};
    const input: ProfileInput = {};
    if (draft.displayName.trim() !== profile.displayName) input.displayName = draft.displayName.trim();
    if (draft.handle.trim() !== profile.handle) input.handle = draft.handle.trim();
    if (draft.bio !== profile.bio) input.bio = draft.bio;
    if (draft.ink !== profile.ink) input.ink = draft.ink;
    if (draft.showHeader !== profile.showHeader) input.showHeader = draft.showHeader;
    if (draft.isPublic !== profile.isPublic) input.isPublic = draft.isPublic;
    if (draft.favoritesVisibility !== profile.favoritesVisibility) {
      input.favoritesVisibility = draft.favoritesVisibility;
    }
    if (draft.collectionVisibility !== profile.collectionVisibility) {
      input.collectionVisibility = draft.collectionVisibility;
    }
    return input;
  }, [profile, draft]);

  if (error && !profile) {
    return (
      <NScreen back title={text.title} demo={false}>
        <NNotice tone="error">{strings.errors[error] ?? strings.errors.unknown}</NNotice>
      </NScreen>
    );
  }

  if (phase !== 'ready' || !profile || !draft) {
    return (
      <NScreen back title={text.title} demo={false}>
        <NNotice tone="loading">{text.loading}</NNotice>
      </NScreen>
    );
  }

  const dirty = Object.keys(changes).length > 0;

  const submit = async () => {
    if (saving) return;
    if (draft.displayName.trim().length === 0) return setProblem(text.nameEmpty);
    if (!HANDLE.test(draft.handle.trim())) return setProblem(text.handleInvalid);
    if (!dirty) return setProblem(text.nothingToSave);
    setSaving(true);
    setProblem(null);
    setSaveError(null);
    const result = await save(changes);
    setSaving(false);
    // Solo cuenta si el servidor devolvió la fila.
    if (result.ok) setSaved(true);
    // Un identificador repetido llega como choque de clave única, no como fallo genérico.
    else if (result.kind === 'duplicate') setProblem(text.handleTaken);
    else setSaveError(result.kind);
  };

  return (
    <NScreen back title={text.title} demo={false}>
      <View style={styles.avatarRow}>
        <Avatar name={draft.displayName} ink={draft.ink} userId={profile.id} size={64} />
        <View style={styles.inks} accessibilityRole="radiogroup" accessibilityLabel={text.avatar}>
          {INKS.map((ink) => (
            <NPress
              key={ink}
              accessibilityRole="radio"
              accessibilityLabel={text.ink[ink]}
              accessibilityState={{ checked: draft.ink === ink }}
              onPress={() => change({ ink })}
              style={styles.inkTarget}>
              <View
                style={[styles.ink, { backgroundColor: color.ink[ink] }, draft.ink === ink && styles.inkSelected]}
              />
            </NPress>
          ))}
        </View>
      </View>
      <NText variant="meta">{text.photoNote}</NText>

      <NField
        label={text.name}
        value={draft.displayName}
        onChangeText={(displayName) => change({ displayName })}
        maxLength={60}
      />

      <NField
        label={text.handle}
        hint={text.handleHint}
        value={draft.handle}
        onChangeText={(handle) => change({ handle: handle.toLowerCase() })}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={30}
      />

      <NField
        label={text.bio}
        hint={text.bioCount(draft.bio.length, BIO_MAX)}
        value={draft.bio}
        onChangeText={(bio) => change({ bio })}
        multiline
        maxLength={BIO_MAX}
      />

      <View style={styles.switchRow}>
        <NText variant="label">{text.header}</NText>
        <Switch
          accessibilityLabel={text.header}
          value={draft.showHeader}
          onValueChange={(showHeader) => change({ showHeader })}
          trackColor={{ true: nocturne.accent.primary, false: nocturne.line.control }}
        />
      </View>

      <NSection title={strings.profile.privacy}>
        <View style={styles.switchRow}>
          <NText variant="label">{text.publicProfile}</NText>
          <Switch
            accessibilityLabel={text.publicProfile}
            value={draft.isPublic}
            onValueChange={(isPublic) => change({ isPublic })}
            trackColor={{ true: nocturne.accent.primary, false: nocturne.line.control }}
          />
        </View>
        <NText variant="meta">
          {draft.isPublic ? strings.profile.publicProfileOn : strings.profile.publicProfileOff}
        </NText>

        <NText variant="label">{strings.profile.favoritesVisibility}</NText>
        <NChips
          options={VISIBILITIES}
          value={draft.favoritesVisibility}
          onChange={(favoritesVisibility) => change({ favoritesVisibility })}
          layout="wrap"
        />

        <NText variant="label">{strings.profile.collectionVisibility}</NText>
        <NChips
          options={VISIBILITIES}
          value={draft.collectionVisibility}
          onChange={(collectionVisibility) => change({ collectionVisibility })}
          layout="wrap"
        />
      </NSection>

      {problem ? <NNotice tone="error">{problem}</NNotice> : null}
      {saveError ? <NNotice tone="error">{strings.errors[saveError] ?? strings.errors.unknown}</NNotice> : null}
      {saved ? <NNotice tone="success">{text.saved}</NNotice> : null}
      <NButton label={saving ? text.saving : text.save} busy={saving} disabled={!dirty} onPress={submit} />

      <Favorites
        current={profile.favoriteWorkIds}
        works={works}
        onSave={setFavorites}
      />
    </NScreen>
  );
}

/**
 * Las cinco favoritas: quitar, reordenar y añadir del catálogo real.
 *
 * Tiene su propio botón de guardar porque es otra escritura: la lista entera se manda a
 * `set_favorite_works`, que la reescribe en una transacción.
 */
function Favorites({
  current,
  works,
  onSave,
}: {
  current: readonly string[];
  works: ReadonlyMap<string, Work>;
  onSave(workIds: readonly string[]): Promise<{ ok: true } | { ok: false; kind: DataErrorKind }>;
}) {
  const [chosen, setChosen] = useState<readonly string[]>(current);
  /** La lista guardada de la que salió la de arriba, para rehacerla cuando cambie. */
  const [from, setFrom] = useState<readonly string[]>(current);
  const [catalog, setCatalog] = useState<Work[] | null>(null);
  const [query, setQuery] = useState('');
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<DataErrorKind | null>(null);
  const [done, setDone] = useState(false);

  if (from !== current) {
    setFrom(current);
    setChosen(current);
  }

  useEffect(() => {
    if (!picking || catalog) return;
    let alive = true;
    createSupabaseCatalog(supabase())
      .listWorks()
      .then((loaded) => alive && setCatalog(loaded))
      .catch((caught) => alive && setProblem(classifyError(caught).kind));
    return () => {
      alive = false;
    };
  }, [picking, catalog]);

  const named = (id: string): Work | undefined => works.get(id) ?? catalog?.find((work) => work.id === id);
  const dirty = chosen.length !== current.length || chosen.some((id, index) => current[index] !== id);

  const move = (index: number, step: number) => {
    const next = [...chosen];
    const target = index + step;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target] as string, next[index] as string];
    setChosen(next);
    setDone(false);
  };

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    setProblem(null);
    const result = await onSave(chosen);
    setSaving(false);
    if (result.ok) setDone(true);
    else setProblem(result.kind);
  };

  const candidates = (catalog ?? []).filter((work) => !chosen.includes(work.id) && matchesQuery(work, query));

  return (
    <NSection title={text.favorites} caption={text.favoritesCount(chosen.length, MAX_FAVORITES)}>
      {chosen.length === 0 ? <NText variant="meta">{strings.profile.chooseFavorites}</NText> : null}
      {chosen.map((id, index) => {
        const work = named(id);
        return (
          <View key={id}>
            {index > 0 ? <NDivider /> : null}
            <View style={styles.favoriteRow}>
              <CoverArt work={work ?? { id, title: id, creators: [], tradition: 'comic_other', workFormats: [], ink: 'cyan', volumes: null, cover: null }} width={40} showTitle={false} decorative />
              <NText style={styles.grow} numberOfLines={2}>
                {work?.title ?? id}
              </NText>
              <NButton
                label="↑"
                variant="secondary"
                accessibilityLabel={text.moveUp(work?.title ?? id)}
                disabled={index === 0}
                onPress={() => move(index, -1)}
              />
              <NButton
                label="↓"
                variant="secondary"
                accessibilityLabel={text.moveDown(work?.title ?? id)}
                disabled={index === chosen.length - 1}
                onPress={() => move(index, 1)}
              />
              <NButton
                label="×"
                variant="secondary"
                accessibilityLabel={text.remove(work?.title ?? id)}
                onPress={() => {
                  setChosen(chosen.filter((item) => item !== id));
                  setDone(false);
                }}
              />
            </View>
          </View>
        );
      })}

      {chosen.length >= MAX_FAVORITES ? <NText variant="meta">{text.favoritesFull}</NText> : null}

      {picking ? (
        <View style={styles.picker}>
          <NText variant="meta">{text.pickFavoritesHint}</NText>
          <NField
            label={text.searchWorks}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {!catalog && !problem ? <NNotice tone="loading">{strings.explore.loading}</NNotice> : null}
          {candidates.slice(0, 12).map((work) => (
            <NPress
              key={work.id}
              accessibilityRole="button"
              accessibilityLabel={text.add(work.title)}
              disabled={chosen.length >= MAX_FAVORITES}
              onPress={() => {
                setChosen([...chosen, work.id]);
                setDone(false);
              }}
              style={styles.candidate}>
              <CoverArt work={work} width={36} showTitle={false} decorative />
              <NText style={styles.grow} numberOfLines={1}>
                {work.title}
              </NText>
            </NPress>
          ))}
          <NButton label={text.done} variant="secondary" onPress={() => setPicking(false)} />
        </View>
      ) : (
        <NButton
          label={text.pickFavorites}
          variant="secondary"
          disabled={chosen.length >= MAX_FAVORITES}
          onPress={() => setPicking(true)}
        />
      )}

      {problem ? <NNotice tone="error">{strings.errors[problem] ?? strings.errors.unknown}</NNotice> : null}
      {done ? <NNotice tone="success">{text.favoritesSaved}</NNotice> : null}
      {/* Rótulo propio: dos botones llamados «Guardar cambios» no se distinguen en voz alta. */}
      <NButton
        label={saving ? text.saving : text.saveFavorites}
        busy={saving}
        disabled={!dirty}
        onPress={submit}
      />
    </NSection>
  );
}

const styles = StyleSheet.create({
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  inks: { flexDirection: 'row', gap: space[2] },
  inkTarget: { width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  ink: { width: 28, height: 28, borderRadius: 14 },
  inkSelected: { borderWidth: 3, borderColor: nocturne.text.primary },
  switchRow: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  favoriteRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[2] },
  grow: { flex: 1 },
  picker: { gap: space[3] },
  candidate: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[2],
  },
});
