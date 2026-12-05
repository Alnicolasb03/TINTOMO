import { demoDataset } from '@/data/demo';
import { createDemoRepositories } from '@/data/repositories/demo';
import { sectionsFromRows, type SectionRow } from '@/data/repositories/mappers';
import { matchesQuery, normalize, queryTerms } from '@/domain/search';
import { DEFAULT_SECTIONS, SECTION_TRADITIONS, sectionOf, sectionOfIn } from '@/domain/taxonomy';

const work = (title: string, creators: string[] = []) => ({ title, creators });

describe('búsqueda del catálogo', () => {
  it('no distingue mayúsculas ni tildes', () => {
    expect(normalize('Persépolis')).toBe('persepolis');
    expect(normalize('Astérix en España')).toBe('asterix en espana');
    expect(matchesQuery(work('Persépolis'), 'persepolis')).toBe(true);
    expect(matchesQuery(work('Persépolis'), 'PERSÉPOLIS')).toBe(true);
  });

  it('busca también por autoría', () => {
    expect(matchesQuery(work('Watchmen', ['Alan Moore', 'Dave Gibbons']), 'moore')).toBe(true);
    expect(matchesQuery(work('Watchmen', ['Alan Moore']), 'gibbons')).toBe(false);
  });

  it('con varias palabras acota, no amplía', () => {
    const maus = work('Maus', ['Art Spiegelman']);
    expect(matchesQuery(maus, 'maus spiegelman')).toBe(true);
    expect(matchesQuery(maus, 'maus moore')).toBe(false);
  });

  it('una consulta vacía o de espacios no filtra nada', () => {
    expect(queryTerms('   ')).toEqual([]);
    expect(matchesQuery(work('Maus'), '')).toBe(true);
    expect(matchesQuery(work('Maus'), '   ')).toBe(true);
  });

  it('busca por trozos de palabra, como quien escribe a medias', () => {
    expect(matchesQuery(work('Solo Leveling'), 'level')).toBe(true);
  });
});

describe('secciones del catálogo', () => {
  it('manhwa y manhua tienen sección propia y no son manga', () => {
    expect(SECTION_TRADITIONS.manga).toEqual(['manga']);
    expect(SECTION_TRADITIONS.manhwa_manhua).toEqual(['manhwa', 'manhua']);
    expect(sectionOf({ tradition: 'manhwa' })).toBe('manhwa_manhua');
    expect(sectionOf({ tradition: 'manhua' })).toBe('manhwa_manhua');
    expect(sectionOf({ tradition: 'manga' })).toBe('manga');
  });

  it('ninguna tradición cae en dos secciones', () => {
    const all = DEFAULT_SECTIONS.flatMap((section) => section.traditions);
    expect(new Set(all).size).toBe(all.length);
  });

  it('una tradición desconocida no tiene sección', () => {
    expect(sectionOf({ tradition: 'webtoon_inventado' })).toBeNull();
    expect(sectionOfIn({ tradition: 'webtoon_inventado' }, DEFAULT_SECTIONS)).toBeNull();
  });

  it('las secciones del repositorio demo son las de serie', async () => {
    const { catalog } = createDemoRepositories(demoDataset, 'u1');
    expect(await catalog.listSections()).toEqual([...DEFAULT_SECTIONS]);
  });
});

describe('secciones tal como llegan de la base de datos', () => {
  const rows: SectionRow[] = [
    {
      id: 'manhwa_manhua',
      sort: 3,
      catalog_section_labels: [
        { language_code: 'es', label: 'Manhwa y manhua' },
        { language_code: 'en', label: 'Manhwa and manhua' },
      ],
      catalog_section_terms: [
        { taxonomy_terms: { slug: 'manhwa' } },
        { taxonomy_terms: { slug: 'manhua' } },
      ],
    },
  ];

  it('toma la etiqueta del idioma pedido', () => {
    expect(sectionsFromRows(rows)[0]?.label).toBe('Manhwa y manhua');
    expect(sectionsFromRows(rows, 'en')[0]?.label).toBe('Manhwa and manhua');
  });

  it('sin etiqueta en ese idioma deja el identificador, no una sección sin nombre', () => {
    expect(sectionsFromRows(rows, 'ja')[0]?.label).toBe('manhwa_manhua');
  });

  it('reúne las tradiciones de la sección', () => {
    expect(sectionsFromRows(rows)[0]?.traditions).toEqual(['manhwa', 'manhua']);
  });

  it('una sección sin reglas ni etiquetas no rompe la pantalla', () => {
    const empty: SectionRow[] = [{ id: 'vacia', sort: 9, catalog_section_labels: [], catalog_section_terms: [] }];
    expect(sectionsFromRows(empty)).toEqual([{ id: 'vacia', label: 'vacia', traditions: [] }]);
  });

  it('las secciones de datos clasifican igual que las de serie', () => {
    const sections = sectionsFromRows(rows);
    expect(sectionOfIn({ tradition: 'manhwa' }, sections)?.id).toBe('manhwa_manhua');
  });
});
