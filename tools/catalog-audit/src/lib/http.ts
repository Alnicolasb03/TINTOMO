export interface HttpClientOptions {
  /** Separación mínima entre peticiones de esta fuente. */
  minIntervalMs: number;
  userAgent: string;
  timeoutMs?: number;
  maxRetries?: number;
  /** Tope de peticiones de la ejecución. Superarlo es un error, no un aviso. */
  maxRequests?: number;
  /** Política Wikimedia: tras una respuesta lenta, esperar más antes de la siguiente. */
  slowResponse?: { thresholdMs: number; penaltyMs: number };
  maxRetryAfterMs?: number;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
}

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly url: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export class RequestBudgetExceeded extends Error {
  constructor(limit: number) {
    super(`Presupuesto de ${limit} peticiones agotado`);
    this.name = 'RequestBudgetExceeded';
  }
}

export interface HttpStats {
  requests: number;
  retries: number;
  errors: number;
  latenciesMs: number[];
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class HttpClient {
  readonly stats: HttpStats = { requests: 0, retries: 0, errors: 0, latenciesMs: [] };
  private nextSlot = 0;
  private queue: Promise<unknown> = Promise.resolve();
  private readonly fetchImpl: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly now: () => number;

  constructor(private readonly options: HttpClientOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.sleep = options.sleep ?? defaultSleep;
    this.now = options.now ?? Date.now;
  }

  /** Las peticiones se serializan: concurrencia 1 por fuente. Un 404 devuelve null. */
  getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T | null> {
    const task = this.queue.then(() => this.execute<T>(url, headers));
    this.queue = task.catch(() => undefined);
    return task;
  }

  private async waitForSlot(): Promise<void> {
    const wait = this.nextSlot - this.now();
    if (wait > 0) await this.sleep(wait);
    this.nextSlot = this.now() + this.options.minIntervalMs;
  }

  private async execute<T>(url: string, headers: Record<string, string>): Promise<T | null> {
    const maxRetries = this.options.maxRetries ?? 2;
    const maxRetryAfterMs = this.options.maxRetryAfterMs ?? 120_000;

    for (let attempt = 0; ; attempt += 1) {
      const { maxRequests } = this.options;
      if (maxRequests !== undefined && this.stats.requests >= maxRequests) {
        throw new RequestBudgetExceeded(maxRequests);
      }
      await this.waitForSlot();
      this.stats.requests += 1;
      const startedAt = this.now();

      let response: Response;
      try {
        response = await this.fetchImpl(url, {
          headers: {
            'User-Agent': this.options.userAgent,
            Accept: 'application/json',
            'Accept-Encoding': 'gzip',
            ...headers,
          },
          signal: AbortSignal.timeout(this.options.timeoutMs ?? 20_000),
        });
      } catch (error) {
        if (attempt < maxRetries) {
          this.stats.retries += 1;
          await this.sleep(1_000 * 2 ** attempt);
          continue;
        }
        this.stats.errors += 1;
        throw new HttpError(`Fallo de red: ${String(error)}`, null, url);
      }

      const latency = this.now() - startedAt;
      this.stats.latenciesMs.push(latency);
      const slow = this.options.slowResponse;
      if (slow && latency > slow.thresholdMs) {
        this.nextSlot = Math.max(this.nextSlot, this.now() + slow.penaltyMs);
      }

      if (response.ok) return (await response.json()) as T;
      if (response.status === 404) return null;

      if (response.status === 429 || response.status >= 500) {
        const retryAfterMs = Number(response.headers.get('retry-after') ?? '0') * 1_000;
        if (attempt < maxRetries && retryAfterMs <= maxRetryAfterMs) {
          this.stats.retries += 1;
          await this.sleep(Math.max(retryAfterMs, 1_000 * 2 ** attempt));
          continue;
        }
      }
      this.stats.errors += 1;
      throw new HttpError(`HTTP ${response.status}`, response.status, url);
    }
  }
}

export function percentile(values: readonly number[], fraction: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1);
  return sorted[Math.max(0, index)] ?? null;
}
