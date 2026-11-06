import { RequestBudgetExceeded } from './lib/http.ts';
import { toIsbn13 } from './lib/isbn.ts';
import { assess } from './lib/match.ts';
import type { Connector, ProviderOutcome, SampleReference, SourceRecord } from './types.ts';

function outcome(
  reference: SampleReference,
  provider: string,
  fields: Partial<ProviderOutcome> & Pick<ProviderOutcome, 'status'>,
): ProviderOutcome {
  return {
    referenceId: reference.id,
    segment: reference.segment,
    provider,
    assessment: null,
    record: null,
    candidateCount: 0,
    note: null,
    fetchedAt: new Date().toISOString(),
    ...fields,
  };
}

/** Ejecuta un conector. Un fallo en una referencia no detiene la auditoría. */
export async function auditConnector(
  connector: Connector,
  references: readonly SampleReference[],
  log: (message: string) => void = () => undefined,
): Promise<ProviderOutcome[]> {
  const reason = connector.unavailableReason();
  if (reason) {
    log(`${connector.name}: omitido. ${reason}`);
    return references.map((reference) =>
      outcome(reference, connector.name, { status: 'skipped', note: reason }),
    );
  }

  const selected = connector.selectReferences?.(references) ?? [...references];
  const selectedIds = new Set(selected.map((reference) => reference.id));

  let byIsbn = new Map<string, SourceRecord[]>();
  let isbnError: string | null = null;
  if (connector.fetchByIsbn) {
    try {
      byIsbn = await connector.fetchByIsbn(selected);
    } catch (error) {
      isbnError = `Fallo en consulta por ISBN: ${String(error)}`;
      log(`${connector.name}: ${isbnError}`);
    }
  }

  const results: ProviderOutcome[] = [];
  let budgetExhausted = false;

  for (const reference of references) {
    if (!selectedIds.has(reference.id)) {
      results.push(
        outcome(reference, connector.name, {
          status: 'skipped',
          note: 'Fuera del subconjunto permitido por el presupuesto de consultas',
        }),
      );
      continue;
    }
    if (budgetExhausted) {
      results.push(
        outcome(reference, connector.name, { status: 'skipped', note: 'Presupuesto agotado' }),
      );
      continue;
    }

    const isbn = reference.edition.isbn ? toIsbn13(reference.edition.isbn) : null;
    const isbnRecords = (isbn && byIsbn.get(isbn)) || [];

    try {
      const hasExactHit = assess(reference, isbnRecords, []).assessment.exactEdition === true;
      const titleRecords = hasExactHit ? [] : await connector.fetchByTitle(reference);
      const { assessment, record } = assess(reference, isbnRecords, titleRecords);
      results.push(
        outcome(reference, connector.name, {
          status: 'evaluated',
          assessment,
          record,
          candidateCount: isbnRecords.length + titleRecords.length,
          note: isbnError,
        }),
      );
      log(`${connector.name} ${reference.id}: obra=${assessment.workFound} edicion=${assessment.exactEdition}`);
    } catch (error) {
      if (error instanceof RequestBudgetExceeded) budgetExhausted = true;
      results.push(outcome(reference, connector.name, { status: 'error', note: String(error) }));
      log(`${connector.name} ${reference.id}: error ${String(error)}`);
    }
  }
  return results;
}
