import type { HttpClient } from '../lib/http.ts';
import type { Connector, SampleReference, SourceRecord } from '../types.ts';

interface MetronSeries {
  id: number;
  series?: string;
  name?: string;
  year_began?: number;
}

/** No ejecutado en vivo: exige cuenta propia. Probado solo con respuestas simuladas. */
export class MetronConnector implements Connector {
  readonly name = 'metron';

  constructor(
    private readonly http: HttpClient,
    private readonly env: NodeJS.ProcessEnv = process.env,
  ) {}

  unavailableReason(): string | null {
    return this.env.METRON_USERNAME && this.env.METRON_PASSWORD
      ? null
      : 'Requiere cuenta Metron (METRON_USERNAME y METRON_PASSWORD); no hay acceso anónimo';
  }

  async fetchByTitle(reference: SampleReference): Promise<SourceRecord[]> {
    const title = reference.workTitle ?? reference.workTitleEs;
    if (!title) return [];
    const auth = Buffer.from(`${this.env.METRON_USERNAME}:${this.env.METRON_PASSWORD}`).toString('base64');
    const url = `https://metron.cloud/api/series/?${new URLSearchParams({ name: title })}`;
    const data = await this.http.getJson<{ results?: MetronSeries[] }>(url, {
      Authorization: `Basic ${auth}`,
    });
    return (data?.results ?? []).map((series) => ({
      provider: 'metron',
      externalId: String(series.id),
      url: `https://metron.cloud/api/series/${series.id}/`,
      kind: 'series' as const,
      title: series.series ?? series.name ?? '',
      creators: [],
      publisher: null,
      year: series.year_began ?? null,
      isbns: [],
      language: null,
    }));
  }
}
