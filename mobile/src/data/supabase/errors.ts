/**
 * Errores de datos con una causa que la interfaz puede explicar. Nunca se convierten en
 * un éxito ni se sustituyen por datos de demostración.
 */
export type DataErrorKind =
  | 'offline' // no hay red o el servidor no responde
  | 'permission' // privilegios SQL o RLS lo rechazan
  | 'expired' // la sesión ya no es válida
  | 'duplicate' // ya existe (restricción única)
  | 'invalid' // datos que el modelo no admite (check, clave ajena)
  | 'credentials' // correo o contraseña incorrectos
  | 'unconfirmed' // falta confirmar el correo
  | 'exists' // ya hay una cuenta con ese correo
  | 'weak_password'
  | 'rate_limit' // demasiados correos o intentos
  | 'unknown';

export class DataError extends Error {
  constructor(
    readonly kind: DataErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'DataError';
  }
}

interface ErrorLike {
  code?: string;
  status?: number;
  name?: string;
  message?: string;
}

const NETWORK = /network request failed|failed to fetch|fetch failed|network error|timeout|ECONNREFUSED|AuthRetryableFetchError/i;

/** Traduce un error de PostgREST, de Auth o de la red a una causa concreta. */
export function classifyError(error: unknown): DataError {
  if (error instanceof DataError) return error;
  const e = (error ?? {}) as ErrorLike;
  const code = e.code ?? '';
  const message = e.message ?? String(error);
  if (NETWORK.test(message) || NETWORK.test(e.name ?? '') || e.status === 0) return new DataError('offline', message);
  // Auth
  if (code === 'invalid_credentials') return new DataError('credentials', message);
  if (code === 'email_not_confirmed') return new DataError('unconfirmed', message);
  if (code === 'user_already_exists' || code === 'email_exists') return new DataError('exists', message);
  if (code === 'weak_password') return new DataError('weak_password', message);
  if (/rate_limit/.test(code) || e.status === 429) return new DataError('rate_limit', message);
  if (code === 'session_expired' || code === 'refresh_token_not_found' || code === 'session_not_found') {
    return new DataError('expired', message);
  }
  // PostgREST y PostgreSQL
  if (code === 'PGRST301' || code === 'PGRST303' || /jwt expired|invalid jwt/i.test(message)) return new DataError('expired', message);
  if (code === '42501' || e.status === 401 || e.status === 403) return new DataError('permission', message);
  if (code === '23505') return new DataError('duplicate', message);
  if (code === '23514' || code === '23503' || code === '22P02' || code === '23502') return new DataError('invalid', message);
  return new DataError('unknown', message);
}
