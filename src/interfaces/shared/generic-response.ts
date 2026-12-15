import { AxiosResponse } from 'axios';
import type { ErrorCode } from './error-code';

export interface IGenericResponse<T> {
  data: T;
  status: boolean;
};
export interface IGenericAxiosResponse<T> extends AxiosResponse<IGenericResponse<T>> {};
export interface IBooleanResponse extends IGenericResponse<boolean> {};

export interface IGenericListResponse<T> {
  items: T[];
  meta: IListMeta;
};

export interface IListMeta {
  count: number;
};

export type TErrorParams = Record<string, string | number>;

export interface IApiFieldError {
  /** Path of the request property, dot-separated: `email`, `lesson.teacherIds`, `dates.2` */
  field: string;
  code: ErrorCode;
  message: string;
  params?: TErrorParams;
};

/** A rejected API call: the body of the error response plus its HTTP status */
export interface IApiError {
  status: false;
  code: ErrorCode;
  /** English fallback; the user sees the translation of `code` */
  message: string;
  params?: TErrorParams;
  errors?: IApiFieldError[];
  statusCode?: number;
};
