export type Segment = 'manga' | 'us' | 'eu' | 'gn';

export const SEGMENTS: readonly Segment[] = ['manga', 'us', 'eu', 'gn'];

export interface Evidence {
  url: string;
  sourceType: string;
  checkedOn: string;
  observed: string[];
}

/** Referencia de la muestra. Sus datos proceden de páginas independientes de las fuentes auditadas. */
export interface SampleReference {
  id: string;
  segment: Segment;
  workTitle: string | null;
  workTitleEs: string | null;
  creators: string[];
  publicationKind: string;
  volumeLabel: string | null;
  edition: {
    title: string | null;
    publisher: string | null;
    year: number | null;
    isbn: string | null;
    format: string | null;
    isReissue: boolean;
  };
  evidence: Evidence[];
  verification: 'verificada' | 'parcial';
  notes: string;
}

/** Registro normalizado devuelto por una fuente. */
export interface SourceRecord {
  provider: string;
  externalId: string;
  url: string;
  kind: 'edition' | 'work' | 'series';
  title: string;
  creators: string[];
  publisher: string | null;
  year: number | null;
  isbns: string[];
  language: string | null;
}

export interface Assessment {
  workFound: boolean;
  /** null cuando la fuente no permite evaluar la edición (por ejemplo, solo series). */
  exactEdition: boolean | null;
  matchedBy: 'isbn' | 'title' | null;
  creatorsMatch: boolean | null;
  publisherMatch: boolean | null;
  yearMatch: boolean | null;
  /** Registro aceptable por título pero con autoría incompatible, o ISBN con otro título. */
  falsePositives: number;
  /** Registros distintos para un mismo ISBN. */
  duplicates: number;
  conflicts: string[];
}

export type OutcomeStatus = 'evaluated' | 'skipped' | 'error';

export interface ProviderOutcome {
  referenceId: string;
  segment: Segment;
  provider: string;
  status: OutcomeStatus;
  assessment: Assessment | null;
  record: SourceRecord | null;
  candidateCount: number;
  note: string | null;
  fetchedAt: string;
}

export interface Connector {
  readonly name: string;
  /** Devuelve el motivo por el que no se puede ejecutar, o null si está disponible. */
  unavailableReason(): string | null;
  /** Subconjunto auditable cuando la fuente impone un presupuesto de consultas. */
  selectReferences?(references: readonly SampleReference[]): SampleReference[];
  fetchByIsbn?(references: readonly SampleReference[]): Promise<Map<string, SourceRecord[]>>;
  fetchByTitle(reference: SampleReference): Promise<SourceRecord[]>;
}
