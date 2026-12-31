// Number formatting utilities

/**
 * Format currency
 */
export function formatCurrency(
  value: number,
  currency = 'BRL',
  locale = 'pt-BR'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value);
}

/**
 * Format number with options
 */
export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
  locale = 'pt-BR'
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Format percentage
 */
export function formatPercent(
  value: number,
  decimals = 1,
  locale = 'pt-BR'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

/**
 * Format bytes to human readable
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${formatNumber(parseFloat((bytes / Math.pow(k, i)).toFixed(dm)), {
    minimumFractionDigits: 0,
    maximumFractionDigits: dm,
  })} ${sizes[i]}`;
}

/**
 * Formata horas decimais como "7 h 18 min". Devolve "—" quando o valor não é finito.
 */
export function formatHours(hours: number | null | undefined): string {
  if (hours == null || !Number.isFinite(hours)) return '—';
  const totalMin = Math.round(Math.abs(hours) * 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const sinal = hours < 0 ? '-' : '';
  if (h === 0) return `${sinal}${m} min`;
  if (m === 0) return `${sinal}${h} h`;
  return `${sinal}${h} h ${m} min`;
}

/**
 * Arredonda segundos com sinal; "—" quando não há valor.
 */
export function formatSeconds(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds)) return '—';
  return `${formatNumber(seconds, { maximumFractionDigits: 0 })}s`;
}

/**
 * Format duration in seconds to human readable
 */
export function formatDuration(seconds): string {
  if (seconds < 0) return '0s';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
  return parts.join(' ');
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Round to specific decimal places
 */
export function round(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Percentual de value sobre total; total zero devolve 0.
 */
export function percentage(value: number, total: number): number {
  return total === 0 ? 0 : (value / total) * 100;
}

/**
 * Arredonda para N casas decimais.
 */
export function roundTo(num: number, decimals: number): number {
  return Math.round(num * 10 ** decimals) / 10 ** decimals;
}
