import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';

import { GeneratedCover } from '@/components/generated-cover';
import type { Work } from '@/domain/catalog';
import { strings } from '@/i18n/es';
import { border, color, COVER_ASPECT, radius } from '@/theme/tokens';
import { artFor } from '@/visual/art';
import type { ArtAsset } from '@/visual/manifest';

interface CoverArtProps {
  work: Pick<Work, 'id' | 'title' | 'ink'>;
  width: number;
  showTitle?: boolean;
  decorative?: boolean;
  /** Para pruebas; en la app se resuelve desde el manifiesto. */
  art?: ArtAsset | null;
}

/** Portada de una obra: imagen aprobada si existe; si no o si falla, cubierta provisional. */
export function CoverArt({ work, width, showTitle, decorative = false, art }: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const asset = art === undefined ? artFor('cover', work.id) : art;

  if (asset && !failed) {
    return (
      <Image
        source={asset.source}
        resizeMode="cover"
        onError={() => setFailed(true)}
        accessible={!decorative}
        accessibilityRole={decorative ? undefined : 'image'}
        accessibilityLabel={decorative ? undefined : strings.art[asset.altKey]}
        style={[styles.image, { width, height: Math.round(width * COVER_ASPECT) }]}
      />
    );
  }

  return (
    <GeneratedCover
      title={work.title}
      ink={work.ink}
      width={width}
      showTitle={showTitle}
      decorative={decorative}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    borderRadius: radius.cover,
    borderWidth: border.thin,
    borderColor: color.line.cover,
    backgroundColor: color.bg.raised,
  },
});
