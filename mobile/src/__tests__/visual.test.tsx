import { fireEvent, render, screen } from '@testing-library/react-native';
import { renderRouter, screen as routerScreen, fireEvent as routerEvent } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { strings } from '@/i18n/es';
import { columnWidth, shelfCoverWidth, textLevelOf } from '@/theme/layout';
import { color, COVER_ASPECT, typeScale } from '@/theme/tokens';
import { artFor, validateAsset } from '@/visual/art';
import { ART_MANIFEST, type ArtAsset } from '@/visual/manifest';

const { readFileSync } = jest.requireActual<{ readFileSync: (path: string, encoding: string) => string }>('fs');

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const asset = (overrides: Partial<ArtAsset> = {}, provenance: Partial<ArtAsset['provenance']> = {}): ArtAsset => ({
  id: 'cover-prueba',
  role: 'cover',
  subject: { kind: 'work', id: 'd1', fictional: true },
  source: 1,
  width: 800,
  height: 1200,
  altKey: 'coverPrueba',
  provenance: {
    origin: 'ai-generated',
    author: 'Prueba',
    tool: 'Herramienta 1.0',
    rightsCheckedOn: '2026-11-06',
    similarityReviewed: true,
    ...provenance,
  },
  status: 'approved',
  ...overrides,
});

describe('tokens', () => {
  const surfaces = Object.values(color.bg);

  it('el texto cumple 4,5:1 sobre todas las superficies', () => {
    for (const text of [color.text.primary, color.text.secondary, color.text.tertiary, color.accent.primary]) {
      for (const surface of surfaces) expect(contrast(text, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('los bordes de control cumplen 3:1 sobre todas las superficies', () => {
    for (const surface of surfaces) expect(contrast(color.line.control, surface)).toBeGreaterThanOrEqual(3);
  });

  it('el texto oscuro se lee sobre el acento y las tintas', () => {
    for (const fill of [color.accent.primary, ...Object.values(color.ink)]) {
      expect(contrast(color.text.onAccent, fill)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('ningún texto baja de 12 sp', () => {
    for (const style of Object.values(typeScale)) expect(style.fontSize).toBeGreaterThanOrEqual(12);
  });
});

describe('disposición', () => {
  it('clasifica el nivel de texto', () => {
    expect(textLevelOf(1)).toBe('normal');
    expect(textLevelOf(1.3)).toBe('large');
    expect(textLevelOf(2)).toBe('max');
  });

  it('calcula columnas desde el ancho real', () => {
    expect(columnWidth(360, 3)).toBe(104);
    expect(columnWidth(411, 3)).toBe(121);
  });

  it('el estante muestra portadas mayores si el texto crece', () => {
    expect(shelfCoverWidth(360, 'large')).toBeGreaterThan(shelfCoverWidth(360, 'normal'));
    expect(shelfCoverWidth(360, 'max')).toBeGreaterThan(shelfCoverWidth(360, 'large'));
  });
});

describe('manifiesto de recursos', () => {
  it('no declara ninguna imagen inexistente', () => {
    expect(ART_MANIFEST).toEqual([]);
  });

  it('todo recurso del manifiesto se puede publicar', () => {
    for (const item of ART_MANIFEST) expect(validateAsset(item)).toEqual([]);
  });

  it('acepta un recurso completo', () => {
    expect(validateAsset(asset())).toEqual([]);
  });

  it('rechaza arte original como portada de una obra real', () => {
    const real = asset({ subject: { kind: 'work', id: 'x', fictional: false } });
    expect(validateAsset(real)).toContain('arte original asignado a una obra real');
    expect(artFor('cover', 'x', [real])).toBeNull();
  });

  it('acepta una portada licenciada de una obra real', () => {
    const licensed = asset({ subject: { kind: 'work', id: 'x', fictional: false } }, { origin: 'licensed' });
    expect(artFor('cover', 'x', [licensed])).toBe(licensed);
  });

  it('ignora lo que no está aprobado o no tiene procedencia', () => {
    expect(artFor('cover', 'd1', [asset({ status: 'draft' })])).toBeNull();
    expect(artFor('cover', 'd1', [asset({}, { tool: '' })])).toBeNull();
    expect(artFor('cover', 'd1', [asset({ altKey: '' })])).toBeNull();
  });

  it('prefiere la imagen con derechos documentados', () => {
    const licensed = asset({ id: 'licenciada' }, { origin: 'licensed' });
    expect(artFor('cover', 'd1', [asset(), licensed])?.id).toBe('licenciada');
  });
});

describe('CoverArt', () => {
  const work = { id: 'd1', title: 'La cartógrafa de tinta', ink: 'cyan' } as const;
  strings.art.coverPrueba = 'Portada de prueba';

  it('sin imagen, se anuncia como cubierta provisional', async () => {
    await render(<CoverArt work={work} width={100} />);
    expect(screen.getByLabelText(strings.cover.provisional(work.title))).toBeTruthy();
  });

  it('mantiene el marco 2:3 con una imagen', async () => {
    await render(<CoverArt work={work} width={100} art={asset()} />);
    const image = screen.getByLabelText('Portada de prueba');
    expect(StyleSheet.flatten(image.props.style).height).toBe(100 * COVER_ASPECT);
  });

  it('si la imagen falla, vuelve a la cubierta provisional', async () => {
    await render(<CoverArt work={work} width={100} art={asset()} />);
    await fireEvent(screen.getByLabelText('Portada de prueba'), 'error');
    expect(screen.getByLabelText(strings.cover.provisional(work.title))).toBeTruthy();
  });
});

describe('Inicio', () => {
  it('abre la obra desde Sigues leyendo', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await routerEvent.press(routerScreen.getByRole('button', { name: /^El último tranvía de Kōfu\. Aoi Hanamura · Manga/ }));
    expect(routerScreen).toHavePathname('/obra/d3');
  });

  it('abre la obra desde Novedades', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await routerEvent.press(routerScreen.getByRole('button', { name: 'Mareas de óxido. Iván Lorca' }));
    expect(routerScreen).toHavePathname('/obra/d2');
  });

  it('la selección editorial se declara de demostración y abre su lista', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(routerScreen.getByText(strings.home.editorialNote)).toBeTruthy();
    await routerEvent.press(routerScreen.getByRole('button', { name: new RegExp(strings.home.editorialKicker) }));
    expect(routerScreen).toHavePathname('/lista/l3');
  });

  it('avisa de que las cubiertas son provisionales', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(routerScreen.getByText(strings.home.coverNote)).toBeTruthy();
  });
});

describe('texto ampliado', () => {
  it('Inicio, la barra y sus componentes no limitan el aumento del sistema', () => {
    const sources = [
      'src/app/(tabs)/index.tsx',
      'src/components/ui/tab-label.tsx',
      'src/components/navigation/adaptive-tab-bar.tsx',
      'src/components/ui/app-header.tsx',
      'src/components/work/work-tile.tsx',
      'src/components/work/progress-row.tsx',
      'src/components/home/editorial-feature.tsx',
    ];
    for (const source of sources) {
      expect(readFileSync(source, 'utf8')).not.toMatch(/maxFontSizeMultiplier|allowFontScaling|numberOfLines/);
    }
  });
});
