import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { LoadError } from '@/components/load-error';
import { NChips, NSection } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import type { Review } from '@/domain/social';
import { SELECTABLE_VISIBILITY, type Visibility } from '@/domain/visibility';
import { strings } from '@/i18n/es';
import { decimal } from '@/i18n/format';
import { useAuth } from '@/state/auth';
import { socialChanged } from '@/state/social-revision';
import { nocturne } from '@/theme/nocturne';
import { space, TOUCH_TARGET } from '@/theme/tokens';

const text = strings.review;
const RATINGS = [1, 2, 3, 4, 5];

const VISIBILITIES: readonly { value: Visibility; label: string }[] = SELECTABLE_VISIBILITY.map((value) => ({
  value,
  label: strings.profile.visibility[value],
}));

interface Loaded {
  work: Work | null;
  review: Review | null;
}

/**
 * Escribir, cambiar o borrar la reseña propia de una obra.
 *
 * El esquema admite una reseña por persona y obra, con puntuación, texto o las dos: aquí
 * se exige lo mismo y no más. Nada se guarda hasta pulsar el botón, y solo cuenta si el
 * servidor devuelve la fila.
 */
export default function ReviewScreen() {
  const { workId } = useLocalSearchParams<{ workId: string }>();
  const router = useRouter();
  const { status } = useAuth();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [rating, setRating] = useState<number | null>(null);
  const [body, setBody] = useState('');
  const [spoilers, setSpoilers] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>('private');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(async (): Promise<Loaded | DataErrorKind> => {
    try {
      const client = supabase();
      const [work, review] = await Promise.all([
        createSupabaseCatalog(client).getWork(workId),
        status === 'signedIn' ? createSupabaseSocial(client).myReviewOfWork(workId) : Promise.resolve(null),
      ]);
      return { work, review };
    } catch (caught) {
      return classifyError(caught).kind;
    }
  }, [workId, status]);

  useEffect(() => {
    let alive = true;
    void load().then((result) => {
      if (!alive) return;
      if (typeof result === 'string') return setError(result);
      setLoaded(result);
      if (result.review) {
        setRating(result.review.rating);
        setBody(result.review.body);
        setSpoilers(result.review.hasSpoilers);
        setVisibility(result.review.visibility);
      }
    });
    return () => {
      alive = false;
    };
  }, [load, attempt]);

  if (status !== 'signedIn') {
    return (
      <NScreen back title={text.title} demo={false}>
        <NNotice tone="info">{text.signInPrompt}</NNotice>
        <NButton label={strings.profile.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  if (error) {
    return (
      <NScreen back title={text.title} demo={false}>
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

  if (!loaded) {
    return (
      <NScreen back title={text.title} demo={false}>
        <NNotice tone="loading">{text.loading}</NNotice>
      </NScreen>
    );
  }

  const social = () => createSupabaseSocial(supabase());

  const submit = async () => {
    if (busy) return;
    // El servidor exige puntuación o texto; aquí se dice antes de gastar un viaje.
    if (rating === null && body.trim().length === 0) return setProblem(text.empty);
    setBusy(true);
    setProblem(null);
    setDone(null);
    try {
      await social().saveReview({ workId, rating, body, hasSpoilers: spoilers, visibility });
      socialChanged();
      setDone(text.saved);
    } catch (caught) {
      setProblem(strings.errors[classifyError(caught).kind] ?? strings.errors.unknown);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await social().removeReview(workId);
      socialChanged();
      router.back();
    } catch (caught) {
      setProblem(strings.errors[classifyError(caught).kind] ?? strings.errors.unknown);
      setBusy(false);
    }
  };

  return (
    <NScreen back title={text.title} demo={false}>
      {loaded.work ? <NText variant="label">{loaded.work.title}</NText> : null}

      <NSection title={text.rating}>
        <View style={styles.stars} accessibilityRole="radiogroup" accessibilityLabel={text.rating}>
          {RATINGS.map((value) => (
            <NPress
              key={value}
              accessibilityRole="radio"
              accessibilityLabel={text.star(decimal(value))}
              accessibilityState={{ checked: rating === value }}
              onPress={() => {
                setRating(value);
                setDone(null);
              }}
              style={styles.star}>
              <NText variant="screenTitle" style={rating !== null && value <= rating ? styles.on : styles.off}>
                ★
              </NText>
            </NPress>
          ))}
        </View>
        <NText variant="meta">{rating === null ? text.noRating : strings.rating(decimal(rating))}</NText>
        {rating === null ? null : (
          <NButton
            label={text.clearRating}
            variant="secondary"
            onPress={() => {
              setRating(null);
              setDone(null);
            }}
          />
        )}
      </NSection>

      <NField
        label={text.body}
        value={body}
        onChangeText={(value) => {
          setBody(value);
          setDone(null);
        }}
        multiline
        maxLength={10000}
      />

      <View style={styles.switchRow}>
        <NText variant="label">{text.spoilers}</NText>
        <Switch
          accessibilityLabel={text.spoilers}
          value={spoilers}
          onValueChange={setSpoilers}
          trackColor={{ true: nocturne.accent.primary, false: nocturne.line.control }}
        />
      </View>

      <NText variant="label">{strings.visibility.label}</NText>
      <NChips options={VISIBILITIES} value={visibility} onChange={setVisibility} layout="wrap" />
      {visibility === 'private' ? <NText variant="meta">{text.privateNote}</NText> : null}

      {problem ? <NNotice tone="error">{problem}</NNotice> : null}
      {done ? <NNotice tone="success">{done}</NNotice> : null}
      <NButton label={busy ? text.saving : text.save} busy={busy} onPress={submit} />
      {loaded.review ? <NButton label={text.remove} variant="secondary" disabled={busy} onPress={remove} /> : null}
    </NScreen>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: space[1] },
  star: { minWidth: TOUCH_TARGET, minHeight: TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  on: { color: nocturne.accent.primary },
  off: { color: nocturne.line.control },
  switchRow: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
});
