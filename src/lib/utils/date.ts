// Date formatting utilities

/**
 * Format a date using Intl.DateTimeFormat
 */
export function formatDate(
  date: Date | string | number,
  options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  },
  locale = 'pt-BR'
): string {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  if (isNaN(d.getTime())) return 'Data inválida';
  return new Intl.DateTimeFormat(locale, options).format(d);
}

/**
 * Format a date with time
 */
export function formatDateTime(
  date: Date | string | number,
  locale = 'pt-BR'
): string {
  return formatDate(date, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }, locale);
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | string | number, locale = 'pt-BR'): string {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (diffInSeconds < 60) return rtf.format(-diffInSeconds, 'second');
  if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
  if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
  if (diffInSeconds < 2592000) return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
  if (diffInSeconds < 31536000) return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
  return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
}

/**
 * Data valida: Date real ou string ISO interpretavel.
 */
export function isValidDate(date: unknown): boolean {
  if (date instanceof Date) return !Number.isNaN(date.getTime());
  return typeof date === 'string' && !Number.isNaN(Date.parse(date));
}

/**
 * Dias inteiros entre duas datas.
 */
export function daysDiff(start: Date, end: Date): number {
  return Math.floor((end.getTime() - start.getTime()) / 86400000);
}
