import { entityId, personKey, publisherKey } from './ids.ts';
import type { Dataset, SourceId, WorkRecord } from './types.ts';

/** Marca que llevan todas las filas del importador, para poder deshacerlas. */
export const IMPORT_TAG = 'catalog-import';

export function quote(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function literal(value: string | number | boolean | null): string {
  if (value === null) return 'null';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return quote(value);
}

interface Row {
  readonly table: string;
  readonly columns: readonly string[];
  readonly values: readonly (string | number | boolean | null)[];
  /** Columnas que identifican la fila; con ellas el insert es idempotente. */
  readonly conflict: string;
}

function insert(row: Row): string {
  const cols = row.columns.join(', ');
  const vals = row.values.map(literal).join(', ');
  return `insert into ${row.table} (${cols}) values (${vals}) on conflict ${row.conflict} do nothing;`;
}

/**
 * Completa una columna que quedó vacía en una fila que ya existe, sin tocar las demás.
 * El `is null` la hace idempotente y además impide pisar un dato más preciso que
 * alguien haya puesto a mano: si ya hay fecha, esta sentencia no hace nada.
 */
function fillIfNull(
  table: string,
  id: string,
  values: Readonly<Record<string, string | number | boolean | null>>,
  emptyColumn: string,
): string {
  const sets = Object.entries(values).map(([column, value]) => `${column} = ${literal(value)}`).join(', ');
  return `update ${table} set ${sets} where id = ${quote(id)} and ${emptyColumn} is null;`;
}

/** Entidades que el importador crea; las lista el deshacer. */
export interface ImportPlan {
  readonly workIds: readonly string[];
  readonly personIds: readonly string[];
  readonly publisherIds: readonly string[];
  readonly seriesIds: readonly string[];
  readonly publicationIds: readonly string[];
  readonly editionIds: readonly string[];
  readonly sql: string;
}

function provenanceRows(
  work: WorkRecord,
  workId: string,
  retrievedAt: string,
): string[] {
  const out: string[] = [];
  for (const [field, source] of Object.entries(work.provenance)) {
    const externalRef = source === 'wikidata' ? work.wikidata : work.evidence[0]?.url ?? null;
    out.push(
      insert({
        table: 'public.field_provenance',
        columns: ['id', 'source_id', 'field_name', 'external_ref', 'retrieved_at', 'work_id'],
        values: [
          entityId('work', `${work.key}:prov:${field}`),
          source satisfies SourceId,
          field,
          externalRef,
          retrievedAt,
          workId,
        ],
        conflict: '(id)',
      }),
    );
  }
  return out;
}

/**
 * Genera el SQL de importación. Es idempotente: los identificadores son
 * deterministas y cada insert lleva `on conflict do nothing`, así que
 * ejecutarlo dos veces no duplica nada.
 */
export function buildImportSql(dataset: Dataset): ImportPlan {
  const lines: string[] = [];
  const workIds: string[] = [];
  const personIds = new Set<string>();
  const publisherIds = new Set<string>();
  const seriesIds: string[] = [];
  const publicationIds: string[] = [];
  const editionIds: string[] = [];
  const retrievedAt = `${dataset.generatedOn}T00:00:00Z`;

  lines.push('-- Importación del primer catálogo real de TINTOMO.');
  lines.push(`-- Conjunto de datos ${dataset.version}, generado el ${dataset.generatedOn}.`);
  lines.push('-- Generado por tools/catalog-import. No editar a mano.');
  lines.push('');
  lines.push('begin;');
  lines.push('');
  lines.push('-- Frenos antes de tocar nada.');
  lines.push(`do $$
declare demo integer;
begin
  -- 1. Las dos obras del catálogo ficticio de desarrollo nunca conviven con el real.
  if exists (
    select 1 from public.works
    where id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002')
      and catalog_state = 'published'
  ) then
    raise exception 'El catálogo ficticio de desarrollo está publicado aquí: retíralo antes de importar obras reales.';
  end if;
  -- 2. En una base con demostración (la local) se avisa, pero no se impide.
  select count(*) into demo from public.works where is_fictional_demo and catalog_state = 'published';
  if demo > 0 then
    raise notice 'Hay % obra(s) de demostración publicadas junto al catálogo real (normal en local).', demo;
  end if;
end;
$$;`);
  lines.push('');

  for (const work of dataset.works) {
    const workId = entityId('work', work.key);
    workIds.push(workId);
    lines.push(`-- ── ${work.canonicalTitle} (${work.key}) ─────────────────────────`);
    lines.push(
      insert({
        table: 'public.works',
        columns: [
          'id',
          'canonical_title',
          'original_language',
          'country_of_origin',
          'first_published_year',
          'status',
          'catalog_state',
          'is_fictional_demo',
        ],
        values: [
          workId,
          work.canonicalTitle,
          work.originalLanguage,
          work.countryOfOrigin,
          work.firstPublishedYear,
          work.status,
          'published',
          false,
        ],
        conflict: '(id)',
      }),
    );

    for (const title of work.titles) {
      lines.push(
        insert({
          table: 'public.work_titles',
          columns: ['id', 'work_id', 'title', 'language_code', 'kind', 'is_primary'],
          values: [
            entityId('work', `${work.key}:title:${title.languageCode}:${title.title}`),
            workId,
            title.title,
            title.languageCode,
            title.kind,
            title.isPrimary === true,
          ],
          conflict: '(work_id, language_code, title)',
        }),
      );
    }

    for (const [index, credit] of work.credits.entries()) {
      const personId = entityId('person', personKey(credit.name));
      personIds.add(personId);
      lines.push(
        insert({
          table: 'public.people',
          columns: ['id', 'display_name', 'native_name', 'country_code', 'is_fictional_demo'],
          values: [personId, credit.name, credit.nativeName ?? null, credit.countryCode ?? null, false],
          conflict: '(id)',
        }),
      );
      lines.push(
        insert({
          table: 'public.credits',
          columns: ['id', 'person_id', 'role_id', 'work_id', 'position'],
          values: [
            entityId('work', `${work.key}:credit:${personKey(credit.name)}:${credit.role}`),
            personId,
            credit.role,
            workId,
            index + 1,
          ],
          conflict: '(id)',
        }),
      );
      if (credit.wikidata) {
        lines.push(
          insert({
            table: 'public.external_ids',
            columns: ['id', 'source_id', 'external_id', 'url', 'person_id'],
            values: [
              entityId('person', `${personKey(credit.name)}:wikidata`),
              'wikidata',
              credit.wikidata,
              `https://www.wikidata.org/wiki/${credit.wikidata}`,
              personId,
            ],
            conflict: '(id)',
          }),
        );
      }
    }

    lines.push(...termRow(work, workId, 'tradition', work.tradition, true));
    if (work.demography) lines.push(...termRow(work, workId, 'demography', work.demography, false));
    for (const genre of work.genres) lines.push(...termRow(work, workId, 'genre', genre, false));

    if (work.wikidata) {
      lines.push(
        insert({
          table: 'public.external_ids',
          columns: ['id', 'source_id', 'external_id', 'url', 'work_id'],
          values: [
            entityId('work', `${work.key}:wikidata`),
            'wikidata',
            work.wikidata,
            `https://www.wikidata.org/wiki/${work.wikidata}`,
            workId,
          ],
          conflict: '(id)',
        }),
      );
    }

    lines.push(...provenanceRows(work, workId, retrievedAt));

    const edition = work.spanishEdition;
    if (edition) {
      const pubKey = publisherKey(edition.publisher);
      const publisherId = entityId('publisher', pubKey);
      publisherIds.add(publisherId);
      const seriesId = entityId('series', `${work.key}:es:${pubKey}`);
      const publicationId = entityId('publication', `${work.key}:es:${pubKey}:${edition.numberLabel ?? 'unico'}`);
      const editionId = entityId('edition', `${work.key}:es:${edition.isbn13 ?? edition.sampleId}`);
      seriesIds.push(seriesId);
      publicationIds.push(publicationId);
      editionIds.push(editionId);

      lines.push(
        insert({
          table: 'public.publishers',
          columns: ['id', 'name', 'kind', 'country_code', 'is_fictional_demo'],
          values: [publisherId, edition.publisher, 'publisher', 'ES', false],
          conflict: '(id)',
        }),
      );
      lines.push(
        insert({
          table: 'public.series',
          columns: [
            'id',
            'title',
            'publisher_id',
            'country_code',
            'language_code',
            'catalog_state',
            'is_fictional_demo',
          ],
          // La serie, no el tomo: si no se conoce su título comercial, se usa el
          // del tomo, que es lo único verificado.
          values: [seriesId, edition.seriesTitle ?? edition.title, publisherId, 'ES', 'es', 'published', false],
          conflict: '(id)',
        }),
      );
      lines.push(
        insert({
          table: 'public.publications',
          columns: ['id', 'series_id', 'kind_id', 'number_label', 'number_sort', 'title', 'catalog_state'],
          values: [
            publicationId,
            seriesId,
            edition.publicationKind,
            edition.numberLabel,
            edition.numberSort,
            edition.title,
            'published',
          ],
          conflict: '(id)',
        }),
      );
      lines.push(
        insert({
          table: 'public.publication_contents',
          columns: ['id', 'publication_id', 'work_id', 'position', 'is_complete_work'],
          values: [
            entityId('publication', `${publicationId}:content`),
            publicationId,
            workId,
            1,
            edition.publicationKind === 'graphic_novel' || edition.publicationKind === 'integral',
          ],
          conflict: '(publication_id, position)',
        }),
      );
      lines.push(
        insert({
          table: 'public.editions',
          columns: [
            'id',
            'publication_id',
            'publisher_id',
            'country_code',
            'language_code',
            'format_id',
            'edition_label',
            'is_original_edition',
            'release_status',
            'catalog_state',
            // El año verificado se guarda como el 1 de enero con precisión `year`:
            // la fecha exacta no está comprobada y el esquema lo deja dicho.
            'released_on',
            'released_precision',
          ],
          values: [
            editionId,
            publicationId,
            publisherId,
            'ES',
            'es',
            edition.format,
            edition.editionLabel,
            false,
            'published',
            'published',
            edition.year === null ? null : `${edition.year}-01-01`,
            edition.year === null ? null : 'year',
          ],
          conflict: '(id)',
        }),
      );
      // Las ediciones importadas antes de que existiera la columna no tienen año.
      if (edition.year !== null) {
        lines.push(
          fillIfNull(
            'public.editions',
            editionId,
            { released_on: `${edition.year}-01-01`, released_precision: 'year' },
            'released_on',
          ),
        );
      }
      if (edition.isbn13) {
        lines.push(
          insert({
            table: 'public.edition_identifiers',
            columns: ['id', 'edition_id', 'scheme', 'value', 'source_id'],
            values: [
              entityId('edition', `${editionId}:isbn13`),
              editionId,
              'isbn13',
              edition.isbn13,
              'tintomo-editorial',
            ],
            conflict: '(edition_id, scheme, value)',
          }),
        );
      }
      // El ISBN-10 se guarda como tal, en su propio esquema. No se convierte.
      if (edition.isbn10) {
        lines.push(
          insert({
            table: 'public.edition_identifiers',
            columns: ['id', 'edition_id', 'scheme', 'value', 'source_id'],
            values: [
              entityId('edition', `${editionId}:isbn10`),
              editionId,
              'isbn10',
              edition.isbn10,
              'tintomo-editorial',
            ],
            conflict: '(edition_id, scheme, value)',
          }),
        );
      }
      for (const [index, item] of edition.evidence.entries()) {
        lines.push(
          insert({
            table: 'public.field_provenance',
            columns: ['id', 'source_id', 'field_name', 'external_ref', 'retrieved_at', 'edition_id'],
            values: [
              entityId('edition', `${editionId}:prov:${index}`),
              'tintomo-editorial',
              item.observed.join(','),
              item.url,
              `${item.checkedOn}T00:00:00Z`,
              editionId,
            ],
            conflict: '(id)',
          }),
        );
      }
    }
    lines.push('');
  }

  lines.push('commit;');

  return {
    sql: `${lines.join('\n')}\n`,
    workIds,
    personIds: [...personIds],
    publisherIds: [...publisherIds],
    seriesIds,
    publicationIds,
    editionIds,
  };
}

function termRow(
  work: WorkRecord,
  workId: string,
  scheme: string,
  slug: string,
  isPrimary: boolean,
): string[] {
  return [
    `insert into public.work_terms (work_id, term_id, is_primary)
select ${quote(workId)}::uuid, t.id, ${isPrimary}
from public.taxonomy_terms t where t.scheme_id = ${quote(scheme)} and t.slug = ${quote(slug)}
on conflict (work_id, term_id) do nothing;`,
  ];
}

/**
 * Deshacer: borra solo lo que creó el importador y solo si nadie lo usa.
 * Nunca borra lecturas, ejemplares, listas ni reseñas de nadie.
 */
export function buildUndoSql(plan: ImportPlan): string {
  const list = (ids: readonly string[]): string =>
    ids.length === 0 ? "['00000000-0000-4000-8000-000000000000']" : `[${ids.map(quote).join(', ')}]`;

  return `-- Deshacer la importación del catálogo real.
-- Solo toca filas creadas por el importador y solo si no hay dependencias legítimas.
-- Si alguien tiene una lectura, un ejemplar, una lista o una reseña, la obra NO se borra:
-- se retira del catálogo, y su dueño conserva su registro.

begin;

create temporary table import_works (id uuid primary key) on commit drop;
insert into import_works (id) select unnest(array${list(plan.workIds)}::uuid[]);

create temporary table import_editions (id uuid primary key) on commit drop;
insert into import_editions (id) select unnest(array${list(plan.editionIds)}::uuid[]);

-- 1. Obras con dependencias de personas: se retiran, no se borran.
create temporary table keep_works (id uuid primary key) on commit drop;
insert into keep_works (id)
select w.id from import_works w
where exists (select 1 from public.reading_logs r where r.work_id = w.id)
   or exists (select 1 from public.favorite_works f where f.work_id = w.id)
   or exists (select 1 from public.reviews rv where rv.work_id = w.id)
   or exists (select 1 from public.wishlist_entries e where e.work_id = w.id)
   or exists (
        select 1 from public.publication_contents pc
        join public.editions ed on ed.publication_id = pc.publication_id
        join public.copies c on c.edition_id = ed.id
        where pc.work_id = w.id)
   or exists (select 1 from public.list_items li where li.work_id = w.id);

update public.works set catalog_state = 'withdrawn'
where id in (select id from keep_works) and catalog_state <> 'withdrawn';

-- 2. El resto se borra en orden, de lo dependiente a lo principal.
delete from public.edition_identifiers
where edition_id in (
  select e.id from import_editions e
  join public.editions ed on ed.id = e.id
  join public.publication_contents pc on pc.publication_id = ed.publication_id
  where pc.work_id not in (select id from keep_works));

delete from public.field_provenance
where edition_id in (select id from import_editions)
   or work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.editions ed
where ed.id in (select id from import_editions)
  and not exists (select 1 from public.copies c where c.edition_id = ed.id)
  and exists (
    select 1 from public.publication_contents pc
    where pc.publication_id = ed.publication_id and pc.work_id not in (select id from keep_works));

delete from public.publication_contents pc
where pc.work_id in (select id from import_works where id not in (select id from keep_works))
  and not exists (select 1 from public.editions ed where ed.publication_id = pc.publication_id);

delete from public.publications p
where p.id = any(array${list(plan.publicationIds)}::uuid[])
  and not exists (select 1 from public.editions ed where ed.publication_id = p.id)
  and not exists (select 1 from public.publication_contents pc where pc.publication_id = p.id);

delete from public.series s
where s.id = any(array${list(plan.seriesIds)}::uuid[])
  and not exists (select 1 from public.publications p where p.series_id = s.id);

delete from public.external_ids
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.work_terms
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.credits
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.work_titles
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.works
where id in (select id from import_works where id not in (select id from keep_works));

-- 3. Personas y editoriales creadas por el importador, solo si quedan sin usar.
delete from public.external_ids ex
where ex.person_id = any(array${list(plan.personIds)}::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = ex.person_id);

delete from public.people p
where p.id = any(array${list(plan.personIds)}::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = p.id)
  and not exists (select 1 from public.person_aliases a where a.person_id = p.id);

delete from public.publishers pub
where pub.id = any(array${list(plan.publisherIds)}::uuid[])
  and not exists (select 1 from public.editions e where e.publisher_id = pub.id or e.imprint_id = pub.id)
  and not exists (select 1 from public.series s where s.publisher_id = pub.id)
  and not exists (select 1 from public.work_publishers wp where wp.publisher_id = pub.id);

do $$
declare restantes integer;
begin
  select count(*) into restantes from public.works w
  where w.id in (select id from import_works) and w.catalog_state = 'withdrawn';
  if restantes > 0 then
    raise notice '% obra(s) conservadas y retiradas porque alguien las usa.', restantes;
  end if;
end;
$$;

commit;
`;
}
