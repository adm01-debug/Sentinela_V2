import { logger } from '@/lib/logger';
export class AppError extends Error { constructor(message: string, public code: string, public details?: unknown) { super(message); this.name = 'AppError'; } }
export const isAppError = (error): error is AppError => error instanceof AppError;
/**
 * Mensagem legivel de qualquer erro.
 *
 * O caso de objeto com `message` importa: todo erro de consulta do Supabase e
 * um `PostgrestError` simples (`{ message, code, details }`), nao instancia de
 * `Error`. Sem este ramo, uma falha de permissao na RLS virava
 * "An unknown error occurred" na tela — o motivo real ficava invisivel.
 */
export const getErrorMessage = (error): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return 'An unknown error occurred';
};
export const handleError = (error: unknown, fallback = 'Something went wrong') => { logger.error(getErrorMessage(error)); return getErrorMessage(error) || fallback; };
