/** Formatação compartilhada dos painéis de transferência de arquivos. */
import { formatBytes } from '@/lib/utils/number';

export { formatBytes };

export function formatDay(day: string): string {
  const [, month, date] = day.split('-');
  return `${date}/${month}`;
}
