import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { NChips, NDivider } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NPress } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { NReadingRow } from '@/components/nocturne/n-works';
import type { Work } from '@/domain/catalog';
import { countByStatus, filterReadings, READING_STATUSES, type SectionFilter, type StatusFilter } from '@/domain/library';
import { SECTIONS } from '@/domain/taxonomy';
import { CoverCredit } from '@/components/cover-credit';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyProfile } from '@/state/my-profile';
import { useMyReadings } from '@/state/my-readings';
import { nocturne } from '@/theme/nocturne';
import { space } from '@/theme/tokens';

const SECTION_OPTIONS: readonly { value: SectionFilter; label: string }[] = [
  { value: 'all', label: strings.common.allSections },
  ...SECTIONS.map((value) => ({ value, label: strings.section[value] })),
];

/**
 * Una lectura cuya obra ya no está publicada (RLS no la devuelve) se sigue mostrando, con un aviso,
 * para que no desaparezca sin explicación y se pueda seguir editando.
 */
function unavailableWork(id: string): Work {
  return { id, title: strings.readings.workUnavailable, creators: [], tradition: 'comic_other', workFormats: [], ink: 'cyan', volumes: null, cover: null };
}

const STATUS_ORDER = new Map(READING_STATUSES.map((status, index) => [status, index]));

/**
 * Biblioteca · Mis lecturas con la cuenta de Supabase. Cada estado se distingue:
 * comprobando sesión, sin sesión, sesión caducada, cargando, error, vacío y con lecturas.
 * Si algo falla se dice; nunca se muestra la demo en su lugar.
 */
export function AccountReadings({ format, onFormatChange, status, onStatusChange }: {
  format: SectionFilter;
  onFormatChange: (format: SectionFilter) => void;
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}) {
  const router = useRouter();
  const auth = useAuth();
  const { profile } = useMyProfile();
  const { phase, error, logs, works, reload } = useMyReadings();

  if (auth.status === 'checking') return <NNotice tone="loading">{strings.account.working}</NNotice>;

  if (auth.status === 'signedOut' || auth.status === 'expired') {
    return (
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
    );
  }

  const account = (
    <View style={styles.account}>
      <NText variant="meta" style={styles.accountText}>
        {/* El identificador, no el correo: esta pantalla se enseña y se captura. */}
        {profile ? strings.account.signedInAs(`@${profile.handle}`) : strings.account.signedIn}
      </NText>
      <NPress accessibilityRole="link" accessibilityLabel={strings.account.title} onPress={() => router.push('/cuenta')} style={styles.accountLink}>
        <NText variant="metaStrong" style={{ color: nocturne.accent.primary }}>
          {strings.account.title}
        </NText>
      </NPress>
    </View>
  );

  if (phase === 'loading' || phase === 'idle') {
    return (
      <View style={styles.block}>
        {account}
        <NNotice tone="loading">{strings.readings.loading}</NNotice>
      </View>
    );
  }

  if (phase === 'error' && error) {
    return (
      <View style={styles.block}>
        {account}
        <NNotice tone="error">{strings.errors[error]}</NNotice>
        {error !== 'expired' ? <NButton label={strings.errors.retry} variant="secondary" onPress={reload} /> : null}
      </View>
    );
  }

  const known = [...works.values()];
  const counts = countByStatus(filterReadings(logs, known, 'all', format));
  const visible = filterReadings(logs, known, status, format).sort(
    (a, b) => (STATUS_ORDER.get(a.status) ?? 0) - (STATUS_ORDER.get(b.status) ?? 0),
  );
  const options: readonly { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: strings.readingStatus.all, count: counts.all },
    ...READING_STATUSES.map((value) => ({ value, label: strings.readingStatus[value], count: counts[value] })),
  ];

  return (
    <View style={styles.block}>
      {account}
      <NText variant="meta">{strings.readings.savedInAccount}</NText>
      <NButton label={strings.readings.add} icon="add" variant="secondary" onPress={() => router.push('/lecturas/anadir')} />
      {logs.length === 0 ? (
        <NNotice tone="info">{strings.readings.empty}</NNotice>
      ) : (
        <>
          <View style={styles.filters}>
            <NChips options={options} value={status} onChange={onStatusChange} />
            <NChips options={SECTION_OPTIONS} value={format} onChange={onFormatChange} layout="wrap" />
          </View>
          {visible.length === 0 ? <NText variant="meta">{strings.library.emptyFilter}</NText> : null}
          <View>
            {visible.map((log, index) => {
              const work = works.get(log.workId) ?? unavailableWork(log.workId);
              return (
                <Fragment key={log.id}>
                  {index > 0 ? <NDivider /> : null}
                  <NReadingRow
                    log={log}
                    work={work}
                    owned={null}
                    wanted={null}
                    onPress={() => router.push({ pathname: '/lecturas/[workId]', params: { workId: work.id } })}
                  />
                </Fragment>
              );
            })}
          </View>
          <CoverCredit works={visible.map((log) => works.get(log.workId) ?? unavailableWork(log.workId))} />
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
