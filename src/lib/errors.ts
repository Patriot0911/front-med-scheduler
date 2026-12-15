import type { FieldValues, Path } from 'react-hook-form';
import { getGlobalI18n } from '@/i18n/client/i18nRef';
import { ErrorCode } from '@/interfaces/shared/error-code';
import type { IApiError, IApiFieldError, TErrorParams } from '@/interfaces/shared/generic-response';
import type { IMutationMeta, IServerErrorsTarget, TServerErrorType } from '@/interfaces/shared/server-errors';

interface ITranslatable {
  code?: string;
  message?: unknown;
  params?: TErrorParams;
};

const RETRYABLE_CODES: string[] = [
  ErrorCode.NetworkError,
  ErrorCode.InternalError,
  ErrorCode.ServiceUnavailable,
  ErrorCode.ExportsBusy,
];

const asApiError = (error: unknown): Partial<IApiError> => (
  error && typeof error === 'object' ? error as Partial<IApiError> : {}
);

/** The text for a code comes from `errors:codes`; an unknown code falls back to the server message */
export const translateError = ({ code, message, params, }: ITranslatable, fallback?: string): string => {
  const i18n = getGlobalI18n();
  const key = `errors:codes.${code}`;
  if (code && i18n.exists(key)) {
    // `<code>_details` — the text that uses the params; without them i18next falls back to `<code>`
    const options: TErrorParams = params && Object.keys(params).length ? { ...params, context: 'details', } : {};
    return i18n.t(key as never, options) as string;
  }
  if (Array.isArray(message)) {
    return message.join(', ');
  }
  if (typeof message === 'string' && message) {
    return message;
  }
  return fallback ?? i18n.t('errors.generic');
};

export const getErrorMessage = (error: unknown, fallback?: string): string => translateError(asApiError(error), fallback);

export const getErrorCode = (error: unknown): string | undefined => asApiError(error).code;

const isRetryableError = (error: unknown): boolean => RETRYABLE_CODES.includes(getErrorCode(error) ?? '');

/** `lesson.teacherIds` → `lesson.teacherIds`, `teacherIds`; `dates.2` → `dates` */
const fieldCandidates = (path: string): string[] => {
  const parts = path.split('.').filter((part) => !/^\d+$/.test(part));
  return parts.map((_, index) => parts.slice(index).join('.'));
};

const resolveField = <T extends FieldValues>(
  { methods, fieldMap, }: IServerErrorsTarget<T>,
  path: string,
): Path<T> | 'root' => {
  for (const candidate of [path, ...fieldCandidates(path),]) {
    const mapped = fieldMap?.[candidate];
    if (mapped) return mapped;
  }
  const values = methods.getValues();
  const existing = fieldCandidates(path).find((candidate) => (
    candidate.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], values) !== undefined
  ));
  return (existing as Path<T> | undefined) ?? 'root';
};

/**
 * Puts the API errors on the form: matching fields turn red with their message, and the banner (`root.server`)
 * lists every message, since most fields show no error text. The banner is set on every failure,
 * so the modal always shows that the request failed.
 */
export const applyServerErrors = <T extends FieldValues>(target: IServerErrorsTarget<T>, error: unknown): void => {
  const apiError = asApiError(error);
  const fieldErrors: IApiFieldError[] = apiError.errors ?? [];
  // generic validation texts ("Required field") need the field name, domain ones already say it
  const withLabels = apiError.code === ErrorCode.ValidationFailed;
  const fieldLines = fieldErrors.map((fieldError) => {
    const message = translateError(fieldError);
    const field = resolveField(target, fieldError.field);
    if (field !== 'root') {
      target.methods.setError(field, { type: 'server', message, });
    }
    const label = withLabels ? target.fieldLabels?.[(field === 'root' ? fieldError.field : field) as Path<T>] : undefined;
    return label ? `${label}: ${message}` : message;
  });

  // a field error repeats the code of the whole response, so the message is not shown twice
  const lines = fieldLines.length ? [...new Set(fieldLines),] : [translateError(apiError),];

  const type: TServerErrorType = isRetryableError(error) ? 'retryable' : 'server';
  const [message, ...details] = lines;
  target.methods.setError('root.server', {
    type,
    message,
    types: details.length ? Object.fromEntries(details.map((line, index) => [String(index), line,])) : undefined,
  });
};

/** Checks `fieldMap` / `fieldLabels` against the form's fields and erases the form type for mutation hooks */
export const formErrorsTarget = <T extends FieldValues>(target: IServerErrorsTarget<T>): IServerErrorsTarget => (
  target as unknown as IServerErrorsTarget
);

export const formErrorsMeta = (form?: IServerErrorsTarget): IMutationMeta | undefined => (form ? { form, } : undefined);
