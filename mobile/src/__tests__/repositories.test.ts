import { demoDataset, DEMO_VIEWER_ID } from '@/data/demo';
import { createDemoRepositories } from '@/data/repositories/demo';
import { readingLogFromRow, workFromRow, type WorkRow } from '@/data/repositories/mappers';

describe('repositorio demo', () => {
  const repos = () => createDemoRepositories(demoDataset, DEMO_VIEWER_ID);

  it('lista obras por sección', async () => {
    const { catalog } = repos();
    expect(await catalog.listWorks({ section: 'manga' })).toHaveLength(3);
    expect(await catalog.listWorks({ section: 'comics' })).toHaveLength(9);
    expect(await catalog.listWorks()).toHaveLength(12);
  });

  it('un recopilatorio aparece en las ediciones de sus dos obras', async () => {
    const { catalog } = repos();
    const titles = (await catalog.editionsOfWork('d5')).map((edition) => edition.title);
    expect(titles).toContain('Costa Norte. Recopilatorio');
  });

  it('no enseña la colección de quien no la comparte ni notas ajenas', async () => {
    const { library } = repos();
    expect(await library.visibleCopiesOf('u3')).toEqual([]);
    const ines = createDemoRepositories(demoDataset, 'u2');
    const copies = await ines.library.visibleCopiesOf(DEMO_VIEWER_ID);
    expect(copies.length).toBeGreaterThan(0);
    expect(copies.every((copy) => copy.note === null)).toBe(true);
  });

  it('una lista privada ajena no se abre ni por id', async () => {
    const { social } = repos();
    expect(await social.listById('l4')).toBeNull();
  });

  it('solo escribe lecturas de la sesión', async () => {
    const { library } = repos();
    const log = await library.saveReadingLog({ workId: 'd5', status: 'reading', progress: null, visibility: 'private' });
    expect(log.userId).toBe(DEMO_VIEWER_ID);
    expect((await library.myReadingLogs()).some((item) => item.workId === 'd5')).toBe(true);
  });
});

describe('conversión de filas de Supabase', () => {
  const row: WorkRow = {
    id: '10000000-0000-4000-8000-000000000003',
    canonical_title: 'El último tranvía de Kōfu',
    work_titles: [
      { title: 'Kōfu no saishū densha', language_code: 'ja', is_primary: false },
      { title: 'El último tranvía de Kōfu', language_code: 'es', is_primary: true },
    ],
    credits: [
      { role_id: 'translator', position: 1, people: { display_name: 'Traductora' } },
      { role_id: 'creator', position: 1, people: { display_name: 'Aoi Hanamura' } },
    ],
    work_terms: [
      { taxonomy_terms: { scheme_id: 'demography', slug: 'seinen' } },
      { taxonomy_terms: { scheme_id: 'tradition', slug: 'manga' } },
      { taxonomy_terms: { scheme_id: 'genre', slug: 'drama' } },
    ],
  };

  it('toma el título del idioma pedido, la autoría y la tradición, no la demografía', () => {
    const work = workFromRow(row);
    expect(work.title).toBe('El último tranvía de Kōfu');
    expect(work.creators).toEqual(['Aoi Hanamura']);
    expect(work.tradition).toBe('manga');
    expect(work.workFormats).toEqual([]);
  });

  it('la tinta de respaldo es estable', () => {
    expect(workFromRow(row).ink).toBe(workFromRow(row).ink);
  });

  it('convierte unidades de progreso del esquema', () => {
    const log = readingLogFromRow({
      id: 'x', user_id: 'u', work_id: 'w', status: 'paused',
      progress_unit: 'chapter', progress_current: 7, progress_total: 14, visibility: 'private',
    });
    expect(log.progress).toEqual({ unit: 'chapters', current: 7, total: 14 });
  });
});
