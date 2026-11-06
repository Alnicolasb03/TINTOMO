import type { Connector, SourceRecord } from '../types.ts';

/**
 * Marcador deliberado. DILVE exige alta de pago y contrato, y su API no admite consulta
 * directa desde un entorno público. Sin credenciales ni respuestas reales, implementar
 * el análisis de ONIX sería suponer un formato que no se ha podido comprobar.
 */
export class DilveConnector implements Connector {
  readonly name = 'dilve';

  unavailableReason(): string {
    return 'Sin credenciales ni condiciones contractuales; pendiente de respuesta de la FGEE';
  }

  fetchByTitle(): Promise<SourceRecord[]> {
    return Promise.reject(new Error('DILVE no está disponible'));
  }
}
