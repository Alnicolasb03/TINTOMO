import { fireEvent, render, screen } from '@testing-library/react-native';
import { renderRouter, screen as routerScreen, fireEvent as routerEvent } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { CoverCredit } from '@/components/cover-credit';
import { coversFromRows } from '@/data/repositories/mappers';
import { COVER_CREDIT, isAllowedCoverUrl } from '@/visual/covers';
import { strings } from '@/i18n/es';
import { columnWidth, shelfCoverWidth, textLevelOf } from '@/theme/layout';
import { color, COVER_ASPECT, typeScale } from '@/theme/tokens';
import { demoWorks } from '@/data/demo-catalog';
import { tabBarPalette } from '@/components/navigation/adaptive-tab-bar';
import { gutterFor, nocturne } from '@/theme/nocturne';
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

  it('los colores de estado de lectura se leen como texto', () => {
    for (const tint of Object.values(color.state)) {
      for (const surface of surfaces) expect(contrast(tint, surface)).toBeGreaterThanOrEqual(4.5);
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

describe('sistema B · Biblioteca nocturna', () => {
  const surfaces = Object.values(nocturne.bg);

  it('todo el texto y los estados cumplen 4,5:1 sobre sus tres superficies', () => {
    const inks = [nocturne.text.primary, nocturne.text.secondary, nocturne.accent.primary, nocturne.accent.warm, ...Object.values(nocturne.status)];
    for (const ink of inks) for (const surface of surfaces) expect(contrast(ink, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(nocturne.text.onAccent, nocturne.accent.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it('los bordes de control llegan a 3:1; el separador es solo decorativo', () => {
    for (const surface of surfaces) expect(contrast(nocturne.line.control, surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(nocturne.line.subtle, nocturne.bg.canvas)).toBeLessThan(3);
  });

  it('la barra solo adopta la paleta B en las pestañas migradas', () => {
    for (const route of ['index', 'biblioteca', 'explorar']) expect(tabBarPalette(route).bg).toBe(nocturne.bg.canvas);
    for (const route of ['comunidad', 'perfil', undefined]) expect(tabBarPalette(route).bg).toBe(color.bg.base);
  });

  it('las pantallas sin migrar no importan el sistema B', () => {
    for (const source of ['src/app/(tabs)/comunidad.tsx', 'src/app/(tabs)/perfil.tsx', 'src/components/screen.tsx']) {
      expect(readFileSync(source, 'utf8')).not.toMatch(/nocturne/);
    }
  });

  it('Explorar y la ficha de obra usan el sistema B, no el antiguo', () => {
    for (const source of ['src/app/(tabs)/explorar.tsx', 'src/app/obra/[id].tsx']) {
      const code = readFileSync(source, 'utf8');
      expect(code).toMatch(/nocturne/);
      expect(code).not.toMatch(/from '@\/components\/screen'/);
    }
  });

  it('márgenes de 16 dp hasta 399 dp y 20 dp a partir de 400', () => {
    expect(gutterFor(360)).toBe(16);
    expect(gutterFor(411)).toBe(20);
  });
});

describe('disposición', () => {
  it('clasifica el nivel de texto', () => {
    expect(textLevelOf(1)).toBe('normal');
    expect(textLevelOf(1.3)).toBe('large');
    // Valor real que da React Native en Android con el sistema al 130 %.
    expect(textLevelOf(1.2999999523162842)).toBe('large');
    expect(textLevelOf(1.15)).toBe('normal');
  });

  it('el cambio de nivel tolera imprecisiones decimales sin adelantarse', () => {
    for (const value of [1.2999999523162842, 1.3, 1.3000001, 1.2995]) expect(textLevelOf(value)).toBe('large');
    for (const value of [1.6999999, 1.7, 1.7000001, 2, 2.0000001]) expect(textLevelOf(value)).toBe('max');
    for (const value of [1, 1.0000001, 1.15, 1.28, 1.289]) expect(textLevelOf(value)).toBe('normal');
    expect(textLevelOf(1.68)).toBe('large');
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
  it('solo hay bocetos de obras ficticias, con texto alternativo y proporción 2:3', () => {
    expect(ART_MANIFEST.length).toBe(6);
    for (const item of ART_MANIFEST) {
      expect(item.subject.fictional).toBe(true);
      expect(strings.art[item.altKey]).toBeTruthy();
      expect(item.height / item.width).toBeCloseTo(COVER_ASPECT);
    }
  });

  it('cada boceto corresponde a su obra de la demo', () => {
    const titles = new Map(demoWorks.map((work) => [work.id, work.title]));
    const files: Record<string, string> = {
      d1: 'La cartógrafa de tinta', d2: 'Mareas de óxido', d3: 'El último tranvía de Kōfu',
      d4: 'Capitana Vértigo', d5: 'Faro de papel', d8: 'Noche de grúas',
    };
    for (const item of ART_MANIFEST) expect(titles.get(item.subject.id)).toBe(files[item.subject.id]);
  });

  it('los bocetos valen en la demo y nunca para publicar', () => {
    for (const item of ART_MANIFEST) {
      expect(validateAsset(item, 'demo')).toEqual([]);
      expect(validateAsset(item, 'release')).toContain('no está aprobado');
    }
    expect(artFor('cover', 'd3')).not.toBeNull();
    expect(artFor('cover', 'd3', ART_MANIFEST, 'release')).toBeNull();
  });

  it('cada boceto apunta a una obra de la demo, nunca a una obra real', () => {
    const ids = new Set(demoWorks.map((work) => work.id));
    for (const item of ART_MANIFEST) {
      expect(ids.has(item.subject.id)).toBe(true);
      expect(item.status).toBe('prototype');
      expect(item.provenance.origin).toBe('ai-generated');
    }
    // Aunque alguien la asignara a otra obra, la regla la rechaza si no es ficticia.
    const moved = { ...ART_MANIFEST[0]!, subject: { kind: 'work' as const, id: 'real-1', fictional: false } };
    expect(validateAsset(moved, 'demo').length).toBeGreaterThan(0);
    expect(validateAsset(moved, 'release').length).toBeGreaterThan(0);
  });

  it('los archivos de las cubiertas miden de verdad 360 × 540 (2:3)', () => {
    const { readdirSync, readFileSync: read } = jest.requireActual<{
      readdirSync: (path: string) => string[];
      readFileSync: (path: string) => Uint8Array;
    }>('fs');
    const dir = 'assets/demo-covers/app';
    const files = readdirSync(dir).filter((name) => name.endsWith('.jpg'));
    expect(files.length).toBe(6);
    for (const name of files) {
      const bytes = read(`${dir}/${name}`);
      // Busca el marcador SOF0/SOF2 de JPEG, que guarda alto y ancho.
      let size: [number, number] | null = null;
      for (let i = 2; i < bytes.length - 9; i++) {
        if (bytes[i] === 0xff && (bytes[i + 1] === 0xc0 || bytes[i + 1] === 0xc2)) {
          size = [(bytes[i + 7]! << 8) | bytes[i + 8]!, (bytes[i + 5]! << 8) | bytes[i + 6]!];
          break;
        }
      }
      expect(size).toEqual([360, 540]);
    }
  });

  it('un boceto nunca se asigna a algo real', () => {
    const real = asset({ status: 'prototype', subject: { kind: 'work', id: 'x', fictional: false } });
    expect(validateAsset(real, 'demo')).toContain('boceto asignado a algo real');
    expect(artFor('cover', 'x', [real], 'demo')).toBeNull();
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
    await render(<CoverArt work={work} width={100} art={null} />);
    expect(screen.getByLabelText(strings.cover.provisional(work.title))).toBeTruthy();
  });

  it('mantiene el marco 2:3 con una imagen', async () => {
    await render(<CoverArt work={work} width={100} art={asset()} />);
    const image = screen.getByLabelText('Portada de prueba');
    expect(StyleSheet.flatten(image.props.style).height).toBe(100 * COVER_ASPECT);
  });

  it('la imagen llena el marco 2:3 sin deformarse', async () => {
    await render(<CoverArt work={work} width={88} art={asset()} />);
    const image = screen.getByLabelText('Portada de prueba');
    const style = StyleSheet.flatten(image.props.style);
    expect(style.height / style.width).toBeCloseTo(COVER_ASPECT);
    expect(image.props.resizeMode).toBe('cover');
  });

  it('sin manifiesto, todas las obras usan la cubierta provisional', () => {
    for (const id of ['d1', 'd3', 'd8']) expect(artFor('cover', id, [])).toBeNull();
  });

  it('si la imagen falla, vuelve a la cubierta provisional', async () => {
    await render(<CoverArt work={work} width={100} art={asset()} />);
    await fireEvent(screen.getByLabelText('Portada de prueba'), 'error');
    expect(screen.getByLabelText(strings.cover.provisional(work.title))).toBeTruthy();
  });

  const linked = {
    url: 'https://covers.openlibrary.org/b/isbn/9788468471525-L.jpg',
    width: 313,
    height: 500,
    alt: 'Portada de One Piece nº 001',
  };

  it('la portada enlazada se muestra y se nombra con su texto alternativo', async () => {
    await render(<CoverArt work={{ ...work, cover: linked }} width={100} art={null} />);
    const image = screen.getByLabelText(linked.alt);
    expect(image.props.source).toEqual({ uri: linked.url });
    expect(StyleSheet.flatten(image.props.style).height).toBe(100 * COVER_ASPECT);
  });

  it('una portada de un host desconocido no se muestra', async () => {
    const intrusa = { ...linked, url: 'https://ejemplo.invalido/portada.jpg' };
    await render(<CoverArt work={{ ...work, cover: intrusa }} width={100} art={null} />);
    expect(screen.queryByLabelText(intrusa.alt)).toBeNull();
    expect(screen.getByLabelText(strings.cover.provisional(work.title))).toBeTruthy();
  });

  it('una portada por http tampoco se muestra', () => {
    expect(isAllowedCoverUrl('http://covers.openlibrary.org/b/isbn/9788468471525-L.jpg')).toBe(false);
    expect(isAllowedCoverUrl(linked.url)).toBe(true);
  });

  it('si la portada enlazada falla, cae a la cubierta provisional', async () => {
    await render(<CoverArt work={{ ...work, cover: linked }} width={100} art={null} />);
    await fireEvent(screen.getByLabelText(linked.alt), 'error');
    expect(screen.getByLabelText(strings.cover.provisional(work.title))).toBeTruthy();
  });
});

describe('Portadas enlazadas', () => {
  const fila = (workId: string, url: string | null) => ({
    source_url: url,
    width: 313,
    height: 500,
    alt_text: 'Portada',
    editions: { publications: { publication_contents: [{ work_id: workId }] } },
  });

  it('cada portada se asigna a las obras de su edición', () => {
    const covers = coversFromRows([fila('w1', 'https://covers.openlibrary.org/a.jpg')]);
    expect(covers.get('w1')?.url).toBe('https://covers.openlibrary.org/a.jpg');
    expect(covers.get('w2')).toBeUndefined();
  });

  it('una portada alojada por nosotros no es una portada enlazada', () => {
    expect(coversFromRows([fila('w1', null)]).size).toBe(0);
  });

  it('el crédito solo aparece si hay alguna portada enlazada en pantalla', async () => {
    const con = { cover: { url: 'https://covers.openlibrary.org/a.jpg', width: 1, height: 1, alt: 'a' } };
    await render(<CoverCredit works={[{ cover: null }]} />);
    expect(screen.queryByText(COVER_CREDIT.label)).toBeNull();
    await render(<CoverCredit works={[{ cover: null }, con]} />);
    expect(screen.getByText(COVER_CREDIT.label)).toBeTruthy();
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
      'src/app/(tabs)/biblioteca.tsx',
      'src/components/nocturne/n-text.tsx',
      'src/components/nocturne/n-screen.tsx',
      'src/components/nocturne/n-controls.tsx',
      'src/components/nocturne/n-works.tsx',
      // DATA-02B1: acceso y lecturas con cuenta.
      'src/components/nocturne/n-forms.tsx',
      'src/components/library/account-readings.tsx',
      'src/app/cuenta/index.tsx',
      'src/app/cuenta/recuperar.tsx',
      'src/app/cuenta/nueva-contrasena.tsx',
      'src/app/auth/callback.tsx',
      'src/app/lecturas/anadir.tsx',
      'src/app/lecturas/[workId].tsx',
    ];
    for (const source of sources) {
      expect(readFileSync(source, 'utf8')).not.toMatch(/maxFontSizeMultiplier|allowFontScaling|numberOfLines/);
    }
  });
});
