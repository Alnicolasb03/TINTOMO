import { Linking, Pressable, StyleSheet } from 'react-native';

import { NText } from '@/components/nocturne/n-text';
import type { Work } from '@/domain/catalog';
import { strings } from '@/i18n/es';
import { COVER_CREDIT, isAllowedCoverUrl, SHOW_LINKED_COVERS } from '@/visual/covers';
import { space } from '@/theme/tokens';

/**
 * Enlace de cortesía a quien sirve las portadas. Open Library lo agradece
 * expresamente, y es lo mínimo cuando se muestra el trabajo de otro.
 * Solo aparece si de verdad hay alguna portada enlazada en pantalla.
 */
export function CoverCredit({ works }: { works: readonly Pick<Work, 'cover'>[] }) {
  const shows =
    SHOW_LINKED_COVERS && works.some((work) => work.cover && isAllowedCoverUrl(work.cover.url));
  if (!shows) return null;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={strings.cover.creditHint}
      onPress={() => {
        void Linking.openURL(COVER_CREDIT.url);
      }}
      style={styles.credit}>
      <NText variant="meta">{COVER_CREDIT.label}</NText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  credit: {
    paddingVertical: space[2],
  },
});
