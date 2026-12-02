import { getGlobalI18n } from '@/i18n/client/i18nRef';
import type { IApiError } from '@/interfaces/shared/generic-response';

/**
 * The API rejects with `{ status: false, message }`, where `message` may be a list
 * (class-validator errors). Falls back to the given text for anything else.
 */
export const getErrorMessage = (error: unknown, fallback?: string): string => {
  const message = (error as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) {
    return message.join(', ');
  }
  if (typeof message === 'string' && message) {
    return message;
  }
  return fallback ?? getGlobalI18n().t('errors.generic');
};

export const getErrorStatusCode = (error: unknown): number | undefined => {
  const statusCode = (error as Partial<IApiError> | null)?.statusCode;
  return typeof statusCode === 'number' ? statusCode : undefined;
};
