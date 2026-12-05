import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ReviewCard } from '@/components/community/social-cards';
import { CoverArt } from '@/components/cover-art';
import { CoverCredit } from '@/components/cover-credit';
import { progressText } from '@/components/library/library-cards';
import { NDivider, NSection } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { ProgressBar } from '@/components/ui/primitives';
import { createSupabaseCatalog } from '@/data/repositories/supabase';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import { byId, type Edition, type Work } from '@/domain/catalog';
import { copiesOf, progressRatio, readingOf, wantsWork as demoWantsWork } from '@/domain/library';
import type { Copy } from '@/domain/library';
import { exploreFeed } from '@/domain/social';
import { sectionOfIn, type CatalogSection } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useDemoSession } from '@/state/demo-session';
import { useMyCollection } from '@/state/my-collection';
import { useMyReadings } from '@/state/my-readings';
import { space } from '@/theme/tokens';

/** Qué está esperando confirmación. Elegir no guarda: solo escribe el botón de confirmar. */
type Pending =
  | { kind: 'reading' }
  | { kind: 'copy'; edition: Edition }
  | { kind: 'wish'; edition: Edition };

interface Loaded {
  work: Work;
  editions: Edition[];
  sections: CatalogSection[];
  /** Obra de los datos demo, no del catálogo: no se puede guardar en la cuenta. */
  demo: boolean;
}

/**
 * Ficha de una obra del catálogo real: sus ediciones y lo que puedes hacer con ella.
 *
 * Se puede mirar sin cuenta; para guardar hace falta sesión, y entonces la
 * seguridad la decide RLS. Las obras de los datos demo, a las que todavía
 * enlazan Inicio y Social, siguen funcionando pero sin acciones.
 */
export default function WorkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { status } = useAuth();
  const demoSession = useDemoSession();
  const readings = useMyReadings();
  const collection = useMyCollection();

  // 'notFound' no es lo mismo que «todavía cargando»: la obra no existe en ninguna parte.
  const [loaded, setLoaded] = useState<Loaded | 'notFound' | null>(null);
  const [loadError, setLoadError] = useState<DataErrorKind | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<DataErrorKind | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async (): Promise<Loaded | DataErrorKind | 'notFound'> => {
    try {
      const catalog = createSupabaseCatalog(supabase());
      const [work, sections, editions] = await Promise.all([
        catalog.getWork(id),
        catalog.listSections(),
        catalog.editionsOfWork(id),
      ]);
      if (work) return { work, editions, sections, demo: false };
    } catch (caught) {
      // Sin catálogo todavía puede ser una obra demo; el error solo importa si tampoco lo es.
      const kind = classifyError(caught).kind;
      const fallback = demoSession.data.works.find((item) => item.id === id);
      if (!fallback) return kind;
    }
    const demoWork = demoSession.data.works.find((item) => item.id === id);
    if (!demoWork) return 'notFound';
    return {
      work: demoWork,
      editions: demoSession.data.editions.filter((edition) => edition.workIds.includes(demoWork.id)),
      sections: [],
      demo: true,
    };
  }, [id, demoSession.data]);

  useEffect(() => {
    let alive = true;
    void load().then((result) => {
      if (!alive) return;
      if (result === 'notFound') setLoaded('notFound');
      else if (typeof result === 'string') setLoadError(result);
      else setLoaded(result);
    });
    return () => {
      alive = false;
    };
  }, [load]);

  if (loadError) {
    return (
      <NScreen demo={false} back>
        <NNotice tone="error">{strings.errors[loadError] ?? strings.errors.unknown}</NNotice>
      </NScreen>
    );
  }

  if (loaded === 'notFound') {
    return (
      <NScreen demo={false} back>
        <NNotice tone="info">{strings.work.notFound}</NNotice>
      </NScreen>
    );
  }

  if (!loaded) {
    return (
      <NScreen demo={false} back>
        <NNotice tone="loading">{strings.work.loading}</NNotice>
      </NScreen>
    );
  }

  const { work, editions, sections, demo } = loaded;
  const label = sections.length > 0 ? sectionOfIn(work, sections)?.label : undefined;
  const meta = [label, strings.tradition[work.tradition], ...work.workFormats.map((f) => strings.workFormat[f])]
    .filter((item, index, all): item is string => Boolean(item) && all.indexOf(item) === index)
    .join(' · ');

  const editionIndex = byId(editions);
  // Lo que ya hay registrado: de la cuenta para el catálogo real, de los datos demo
  // para las obras de demostración, que no guardan nada en el servidor.
  const log = demo
    ? readingOf(demoSession.data, demoSession.viewerId, work.id)
    : readings.logs.find((item) => item.workId === work.id);
  const ratio = log ? progressRatio(log) : null;
  const detail = log ? progressText(log) : null;
  const copies: readonly Copy[] = (
    demo ? copiesOf(demoSession.data, demoSession.viewerId) : collection.copies
  ).filter((copy) => editionIndex.has(copy.editionId));
  const ownedEditions = new Set(copies.map((copy) => copy.editionId));
  // Un deseo puede apuntar a una edición concreta o a la obra entera (editionId null).
  const wantedEditions = new Set(
    collection.wishlist.map((entry) => entry.editionId).filter((id): id is string => id !== null),
  );
  const wantsWork = demo
    ? demoWantsWork(demoSession.data, demoSession.viewerId, work.id)
    : collection.wishlist.some((entry) => entry.workId === work.id && entry.editionId === null);
  // Las reseñas siguen siendo de los datos demo: la parte social llega en la etapa F.
  const reviews = demo
    ? exploreFeed(demoSession.data).reviews.filter((review) => review.workId === work.id)
    : [];
  const canSave = status === 'signedIn' && !demo;

  const choose = (next: Pending) => {
    setPending(next);
    setSaveError(null);
    setSaved(false);
  };

  const confirm = async () => {
    if (!pending || saving) return;
    setSaving(true);
    setSaveError(null);
    const result =
      pending.kind === 'reading'
        ? await readings.save({ workId: work.id, status: 'pending', progress: null, visibility: 'private' })
        : pending.kind === 'copy'
          ? await collection.saveCopy({ editionId: pending.edition.id, medium: 'physical' })
          : await collection.addWish(work.id, pending.edition.id);
    setSaving(false);
    // Solo cuenta si el servidor devolvió la fila.
    if (result.ok) {
      setPending(null);
      setSaved(true);
    } else {
      setSaveError(result.kind);
    }
  };

  const confirmBlock = (hint: string) => (
    <View style={styles.block}>
      <NText variant="meta">{hint}</NText>
      {saveError ? <NNotice tone="error">{strings.errors[saveError] ?? strings.errors.unknown}</NNotice> : null}
      <NButton label={saving ? strings.readings.saving : strings.work.confirm} busy={saving} onPress={confirm} />
      <NButton
        label={strings.work.cancel}
        variant="secondary"
        disabled={saving}
        onPress={() => {
          setPending(null);
          setSaveError(null);
        }}
      />
    </View>
  );

  return (
    <NScreen demo={false} back>
      <View style={styles.hero}>
        <CoverArt work={work} width={120} showTitle={false} decorative />
        <View style={styles.heroText}>
          <NText variant="screenTitle" accessibilityRole="header">
            {work.title}
          </NText>
          <NText variant="meta">{work.creators.join(', ')}</NText>
          {meta ? <NText variant="label">{meta}</NText> : null}
        </View>
      </View>

      {demo ? <NNotice tone="info">{strings.work.demoNotice}</NNotice> : null}
      {!demo && status !== 'signedIn' ? (
        <View style={styles.block}>
          <NNotice tone="info">{strings.work.signInToSave}</NNotice>
          <NButton
            label={strings.readings.signInAction}
            variant="secondary"
            onPress={() => router.push('/cuenta')}
          />
        </View>
      ) : null}
      {saved ? <NNotice tone="success">{strings.work.saved}</NNotice> : null}

      <NSection title={strings.work.yourReading}>
        {log ? (
          <View style={styles.block}>
            <NText>{strings.readingStatus[log.status]}</NText>
            {ratio !== null && ratio > 0 && log.status !== 'finished' ? (
              <ProgressBar ratio={ratio} muted={log.status !== 'reading'} />
            ) : null}
            {detail ? <NText variant="meta">{detail}</NText> : null}
          </View>
        ) : (
          <NText variant="meta">{strings.work.noReading}</NText>
        )}
        {canSave && !log ? (
          pending?.kind === 'reading' ? (
            confirmBlock(strings.work.addReadingHint)
          ) : (
            <NButton
              label={strings.work.addReading}
              variant="secondary"
              disabled={pending !== null}
              onPress={() => choose({ kind: 'reading' })}
            />
          )
        ) : null}
        {canSave && log ? <NText variant="meta">{strings.work.alreadyReading}</NText> : null}
      </NSection>

      <NSection title={strings.work.yourCopies}>
        {copies.length === 0 ? <NText variant="meta">{strings.work.noCopies}</NText> : null}
        {copies.map((copy) => (
          <View key={copy.id} style={styles.block}>
            <NText>{editionIndex.get(copy.editionId)?.title}</NText>
            <NText variant="meta">
              {copy.medium === 'physical' ? strings.library.physical : strings.library.digital}
            </NText>
          </View>
        ))}
        {wantsWork ? <NText variant="meta">{strings.library.wantedTag}</NText> : null}
      </NSection>

      <NSection title={strings.work.editions}>
        {editions.length === 0 ? <NText variant="meta">{strings.work.noEditions}</NText> : null}
        {editions.map((edition, index) => {
          const owned = ownedEditions.has(edition.id);
          const wanted = wantedEditions.has(edition.id) || wantsWork;
          return (
            <View key={edition.id} style={styles.block}>
              {index > 0 ? <NDivider /> : null}
              <NText variant="workTitle">{edition.title}</NText>
              <NText variant="meta">
                {[strings.binding[edition.binding], edition.publisher, edition.year]
                  .filter(Boolean)
                  .join(' · ')}
              </NText>
              {edition.isbn ? <NText variant="meta">ISBN {edition.isbn}</NText> : null}

              {owned ? <NText variant="meta">{strings.work.alreadyOwned}</NText> : null}
              {wanted ? <NText variant="meta">{strings.work.alreadyWanted}</NText> : null}

              {canSave && pending?.kind === 'copy' && pending.edition.id === edition.id
                ? confirmBlock(strings.work.ownEditionHint)
                : null}
              {canSave && pending?.kind === 'wish' && pending.edition.id === edition.id
                ? confirmBlock(strings.work.wantEditionHint)
                : null}

              {canSave && pending === null ? (
                <View style={styles.actions}>
                  {owned ? null : (
                    <NButton
                      label={strings.work.ownEdition}
                      variant="secondary"
                      onPress={() => choose({ kind: 'copy', edition })}
                    />
                  )}
                  {wanted ? null : (
                    <NButton
                      label={strings.work.wantEdition}
                      variant="secondary"
                      onPress={() => choose({ kind: 'wish', edition })}
                    />
                  )}
                </View>
              ) : null}
            </View>
          );
        })}
      </NSection>

      <NSection title={strings.work.reviews}>
        {reviews.length === 0 ? <NText variant="meta">{strings.work.noReviews}</NText> : null}
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </NSection>

      <CoverCredit works={[work]} />
    </NScreen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', gap: space[4], alignItems: 'flex-end' },
  heroText: { flex: 1, gap: space[1] },
  block: { gap: space[2] },
  actions: { gap: space[2] },
});
