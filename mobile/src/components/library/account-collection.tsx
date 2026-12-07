import { useRouter } from 'expo-router';
import { Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { NChips, NDivider } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NPress } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { NCopyRow, NWishRow } from '@/components/nocturne/n-works';
import type { Edition, Work } from '@/domain/catalog';
import { sectionOf, SECTIONS } from '@/domain/taxonomy';
import type { CopyMedium, SectionFilter } from '@/domain/library';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyProfile } from '@/state/my-profile';
import { useMyCollection } from '@/state/my-collection';
import { useMyReadings } from '@/state/my-readings';
import { nocturne } from '@/theme/nocturne';
import { space } from '@/theme/tokens';

const SECTION_OPTIONS: readonly { value: SectionFilter; label: string }[] = [
  { value: 'all', label: strings.common.allSections },
  ...SECTIONS.map((value) => ({ value, label: strings.section[value] })),
];

/** Una obra que el catálogo ya no devuelve: no desaparece sin explicación. */
function unavailableWork(id: string): Work {
  return {
    id,
    title: strings.readings.workUnavailable,
    creators: [],
    tradition: 'comic_other',
    workFormats: [],
    ink: 'cyan',
    volumes: null,
  cover: null,
  };
}

/** Una edición que el catálogo ya no devuelve. */
function unavailableEdition(id: string): Edition {
  return { id, workIds: [], title: strings.myCopies.editionUnavailable, publisher: '', year: 0, binding: 'paperback', isbn: null };
}

/**
 * Lo que comparten Mi colección y Deseados: comprobar la sesión y el estado de la carga.
 * Devuelve el aviso que toca, o null si ya se puede pintar el contenido.
 */
function useGate(): { blocked: ReactNode | null; account: ReactNode } {
  const router = useRouter();
  const auth = useAuth();
  const { profile } = useMyProfile();

  const account = (
    <View style={styles.account}>
      <NText variant="meta" style={styles.accountText}>
        {/* El identificador, no el correo: esta pantalla se enseña y se captura. */}
        {profile ? strings.account.signedInAs(`@${profile.handle}`) : strings.account.signedIn}
      </NText>
      <NPress
        accessibilityRole="link"
        accessibilityLabel={strings.account.title}
        onPress={() => router.push('/cuenta')}
        style={styles.accountLink}>
        <NText variant="metaStrong" style={{ color: nocturne.accent.primary }}>
          {strings.account.title}
        </NText>
      </NPress>
    </View>
  );

  if (auth.status === 'checking') return { blocked: <NNotice tone="loading">{strings.account.working}</NNotice>, account };

  if (auth.status === 'signedOut' || auth.status === 'expired') {
    return {
      account,
      blocked: (
        <View style={styles.block}>
          <NNotice tone={auth.status === 'expired' ? 'error' : 'info'}>
            {auth.status === 'expired' ? strings.errors.expired : strings.readings.signInPrompt}
          </NNotice>
          <NButton
            label={auth.status === 'expired' ? strings.readings.expiredAction : strings.readings.signInAction}
            icon="person-circle-outline"
            onPress={() => router.push('/cuenta')}
          />
        </View>
      ),
    };
  }
  return { blocked: null, account };
}

/** Cargando o error, con reintento. Igual que en Mis lecturas: nunca se cae a la demo. */
function useLoadState(loadingText: string): ReactNode | null {
  const { phase, error, reload } = useMyCollection();
  if (phase === 'loading' || phase === 'idle') return <NNotice tone="loading">{loadingText}</NNotice>;
  if (phase === 'error' && error) {
    return (
      <View style={styles.block}>
        <NNotice tone="error">{strings.errors[error]}</NNotice>
        {error !== 'expired' ? <NButton label={strings.errors.retry} variant="secondary" onPress={reload} /> : null}
      </View>
    );
  }
  return null;
}

/**
 * Biblioteca · Mi colección con la cuenta. Un ejemplar es de una EDICIÓN concreta: la misma obra
 * puede estar varias veces, en papel y en digital, o en ediciones distintas.
 */
export function AccountCollection({ format, onFormatChange, medium, onMediumChange }: {
  format: SectionFilter;
  onFormatChange: (format: SectionFilter) => void;
  medium: CopyMedium | 'all';
  onMediumChange: (medium: CopyMedium | 'all') => void;
}) {
  const router = useRouter();
  const { copies, editions, works } = useMyCollection();
  const { logs } = useMyReadings();
  const { blocked, account } = useGate();
  const loading = useLoadState(strings.myCopies.loading);
  if (blocked) return <>{blocked}</>;
  if (loading) {
    return (
      <View style={styles.block}>
        {account}
        {loading}
      </View>
    );
  }

  const items = copies.map((copy) => {
    const edition = editions.get(copy.editionId) ?? unavailableEdition(copy.editionId);
    const related = edition.workIds.flatMap((id) => [works.get(id) ?? unavailableWork(id)]);
    const first = related[0] ?? unavailableWork(copy.editionId);
    return {
      copy,
      edition,
      works: related.length > 0 ? related : [first],
      // El estado de lectura es independiente: se tiene algo sin haberlo leído.
      readingStatus: logs.find((log) => log.workId === first.id)?.status ?? null,
    };
  });

  const inSection = (item: (typeof items)[number]) =>
    format === 'all' || item.works.some((work) => sectionOf(work) === format);
  const counts = {
    all: items.filter(inSection).length,
    physical: items.filter((item) => inSection(item) && item.copy.medium === 'physical').length,
    digital: items.filter((item) => inSection(item) && item.copy.medium === 'digital').length,
  };
  const options: readonly { value: CopyMedium | 'all'; label: string; count: number }[] = [
    { value: 'all', label: strings.common.all, count: counts.all },
    { value: 'physical', label: strings.library.physical, count: counts.physical },
    { value: 'digital', label: strings.library.digital, count: counts.digital },
  ];
  const visible = items.filter((item) => inSection(item) && (medium === 'all' || item.copy.medium === medium));

  return (
    <View style={styles.block}>
      {account}
      <NText variant="meta">{strings.myCopies.savedInAccount}</NText>
      <NButton label={strings.myCopies.add} icon="add" variant="secondary" onPress={() => router.push('/ejemplar/anadir')} />
      {copies.length === 0 ? (
        <NNotice tone="info">{strings.myCopies.empty}</NNotice>
      ) : (
        <>
          <View style={styles.filters}>
            <NChips options={options} value={medium} onChange={onMediumChange} layout="wrap" />
            <NChips options={SECTION_OPTIONS} value={format} onChange={onFormatChange} layout="wrap" />
          </View>
          {visible.length === 0 ? <NText variant="meta">{strings.library.emptyFilter}</NText> : null}
          <View>
            {visible.map((item, index) => (
              <Fragment key={item.copy.id}>
                {index > 0 ? <NDivider /> : null}
                <NCopyRow
                  {...item}
                  onPress={() => router.push({ pathname: '/ejemplar/[copyId]', params: { copyId: item.copy.id } })}
                />
              </Fragment>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

/** Biblioteca · Deseados con la cuenta. Independiente de lecturas y de colección. */
export function AccountWishlist({ format, onFormatChange }: {
  format: SectionFilter;
  onFormatChange: (format: SectionFilter) => void;
}) {
  const router = useRouter();
  const { wishlist, editions, works } = useMyCollection();
  const { logs } = useMyReadings();
  const { blocked, account } = useGate();
  const loading = useLoadState(strings.myWishes.loading);
  if (blocked) return <>{blocked}</>;
  if (loading) {
    return (
      <View style={styles.block}>
        {account}
        {loading}
      </View>
    );
  }

  const items = wishlist.map((entry) => ({
    entry,
    work: works.get(entry.workId) ?? unavailableWork(entry.workId),
    edition: entry.editionId ? (editions.get(entry.editionId) ?? unavailableEdition(entry.editionId)) : null,
    readingStatus: logs.find((log) => log.workId === entry.workId)?.status ?? null,
  }));
  const visible = items.filter((item) => format === 'all' || sectionOf(item.work) === format);

  return (
    <View style={styles.block}>
      {account}
      <NText variant="meta">{strings.myWishes.savedInAccount}</NText>
      <NButton label={strings.myWishes.add} icon="add" variant="secondary" onPress={() => router.push('/deseado/anadir')} />
      {wishlist.length === 0 ? (
        <NNotice tone="info">{strings.myWishes.empty}</NNotice>
      ) : (
        <>
          <View style={styles.filters}>
            <NChips options={SECTION_OPTIONS} value={format} onChange={onFormatChange} layout="wrap" />
          </View>
          {visible.length === 0 ? <NText variant="meta">{strings.library.emptyFilter}</NText> : null}
          <View>
            {visible.map((item, index) => (
              <Fragment key={item.entry.id}>
                {index > 0 ? <NDivider /> : null}
                <NWishRow
                  {...item}
                  onPress={() => router.push({ pathname: '/deseado/[id]', params: { id: item.entry.id } })}
                />
              </Fragment>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  filters: { gap: space[2] },
  account: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space[3] },
  accountText: { flexShrink: 1 },
  accountLink: { minHeight: 48, justifyContent: 'center' },
});
