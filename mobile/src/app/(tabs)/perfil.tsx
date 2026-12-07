import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { CoverCredit } from '@/components/cover-credit';
import { LoadError } from '@/components/load-error';
import { NDivider, NSection } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { Avatar } from '@/components/ui/avatar';
import { MAX_FAVORITES } from '@/domain/social';
import type { Visibility } from '@/domain/visibility';
import { strings } from '@/i18n/es';
import { decimal } from '@/i18n/format';
import { useAuth } from '@/state/auth';
import { useMyProfile } from '@/state/my-profile';
import { CONTENT_MAX_WIDTH, space } from '@/theme/tokens';

const text = strings.profile;

/**
 * Perfil de la cuenta, sobre datos reales: identidad, las cinco favoritas, las cifras de
 * lectura que cuenta el servidor y quién ve qué.
 *
 * Sin sesión no se inventa un perfil: se dice que hace falta entrar. Lo social —listas,
 * reseñas y seguimiento— no aparece todavía, y el aviso lo dice en vez de rellenarlo con
 * la demostración.
 */
export default function ProfileScreen() {
  const router = useRouter();
  const { status } = useAuth();
  const { phase, error, profile, stats, works, reload } = useMyProfile();
  const { width } = useWindowDimensions();

  if (status !== 'signedIn') {
    return (
      <NScreen title={text.title} demo={false}>
        <NNotice tone="info">{text.signInPrompt}</NNotice>
        <NButton label={text.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  if (error) {
    return (
      <NScreen title={text.title} demo={false}>
        <LoadError kind={error} onRetry={() => void reload()} />
      </NScreen>
    );
  }

  if (phase !== 'ready' || !profile) {
    return (
      <NScreen title={text.title} demo={false}>
        <NNotice tone="loading">{text.loading}</NNotice>
      </NScreen>
    );
  }

  const favorites = profile.favoriteWorkIds.flatMap((id) => works.get(id) ?? []);
  const available = Math.min(width, CONTENT_MAX_WIDTH) - space[4] * 2;
  const coverWidth = Math.floor((available - space[2] * (MAX_FAVORITES - 1)) / MAX_FAVORITES);
  const says = (value: Visibility) => text.visibility[value];

  return (
    <NScreen title={text.title} demo={false}>
      <View style={styles.identity}>
        <Avatar name={profile.displayName} ink={profile.ink} userId={profile.id} size={72} />
        <View style={styles.names}>
          <NText variant="screenTitle" accessibilityRole="header">
            {profile.displayName}
          </NText>
          <NText variant="label">@{profile.handle}</NText>
        </View>
      </View>
      {profile.bio.length > 0 ? <NText>{profile.bio}</NText> : <NText variant="meta">{text.noBio}</NText>}
      <NButton label={text.edit} variant="secondary" onPress={() => router.push('/editar-perfil')} />

      <NSection title={text.ownFavorites}>
        {favorites.length === 0 ? (
          <NText variant="meta">{text.chooseFavorites}</NText>
        ) : (
          <View style={styles.favorites}>
            {favorites.map((work, index) => (
              <NPress
                key={work.id}
                accessibilityRole="button"
                accessibilityLabel={`${index + 1}. ${work.title}`}
                onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
                style={[styles.favorite, { width: coverWidth }]}>
                {/* Decorativa: el botón ya se nombra con el puesto y el título. */}
                <CoverArt work={work} width={coverWidth} showTitle={false} decorative />
                <NText variant="meta" numberOfLines={2} maxFontSizeMultiplier={1.1}>
                  {work.title}
                </NText>
              </NPress>
            ))}
          </View>
        )}
      </NSection>

      {stats ? (
        <NSection title={text.numbers} caption={text.statsNote}>
          <View style={styles.stats}>
            <Stat value={String(stats.finished)} label={text.finished} />
            <Stat value={String(stats.reading)} label={text.reading} />
            <Stat value={String(stats.reviews)} label={text.reviews} />
            <Stat
              value={stats.averageRating === null ? '–' : decimal(stats.averageRating)}
              label={text.average}
            />
          </View>
        </NSection>
      ) : null}

      <NSection title={text.privacy}>
        <View style={styles.rows}>
          <Row label={text.publicProfile} value={profile.isPublic ? strings.common.yes : strings.common.no} />
          <NText variant="meta">{profile.isPublic ? text.publicProfileOn : text.publicProfileOff}</NText>
          <NDivider />
          <Row label={text.favoritesVisibility} value={says(profile.favoritesVisibility)} />
          <NDivider />
          <Row label={text.collectionVisibility} value={says(profile.collectionVisibility)} />
        </View>
      </NSection>

      <NText variant="meta">{text.socialPending}</NText>
      <CoverCredit works={favorites} />
    </NScreen>
  );
}

/**
 * Una cifra con su rótulo, anunciada como una sola cosa.
 *
 * Suelta, la columna se anunciaba primero con los cuatro números y después con los cuatro
 * rótulos: «0, 1, 1, 4, Leídas, Leyendo, Reseñas, Media». Visto en el árbol, etapa G.
 */
function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View
      style={styles.stat}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label}: ${value}`}>
      <NText variant="screenTitle" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {value}
      </NText>
      <NText variant="meta" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {label}
      </NText>
    </View>
  );
}

/** Un ajuste y su valor, anunciados juntos: «Perfil público: No», no «Perfil público», «No». */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row} accessible accessibilityRole="text" accessibilityLabel={`${label}: ${value}`}>
      <NText variant="label" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {label}
      </NText>
      <NText accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{value}</NText>
    </View>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  names: { flex: 1, gap: space[1] },
  favorites: { flexDirection: 'row', gap: space[2] },
  favorite: { gap: space[1] },
  stats: { flexDirection: 'row', gap: space[4], flexWrap: 'wrap' },
  stat: { gap: space[1], minWidth: 64 },
  rows: { gap: space[2] },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space[3], alignItems: 'baseline' },
});
