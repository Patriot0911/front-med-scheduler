import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';

/** Where a failed mutation shows its errors: the fields of this form and its error banner */
export interface IServerErrorsTarget<T extends FieldValues = FieldValues> {
  methods: UseFormReturn<T>;
  /** API field path → form field; `'root'` sends the error to the banner (fields without an error text) */
  fieldMap?: Record<string, Path<T> | 'root'>;
  /** Field names for errors listed in the banner */
  fieldLabels?: Partial<Record<Path<T>, string>>;
};

export interface IMutationMeta extends Record<string, unknown> {
  /** The form shows the errors itself, the toast only signals the failure */
  form?: IServerErrorsTarget;
  /** The form is not known to the hook: the component applies the errors in `mutate(…, { onError })` */
  errorsInForm?: boolean;
};

export type TServerErrorType = 'server' | 'retryable';
