import { AxiosResponse } from 'axios';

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

/** A rejected API call: the body of the error response plus its HTTP status */
export interface IApiError {
  status: false;
  message: string | string[];
  statusCode?: number;
};
