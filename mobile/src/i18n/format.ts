import { strings } from '@/i18n/es';

/** "2026-11-03" → "3 nov". No usa Date para evitar desfases por zona horaria. */
export function shortDate(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  const name = strings.common.months[(month ?? 1) - 1];
  return `${day ?? ''} ${name ?? ''}`.trim();
}

export function decimal(value: number): string {
  return String(value).replace('.', ',');
}
