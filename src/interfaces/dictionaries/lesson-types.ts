import type { IGenericListResponse } from '../shared/generic-response';

export interface ILessonType {
  id: string;
  name: string;
};

export interface ILessonTypeListItem extends ILessonType {
  lessonsCount: number;
};

export interface ILessonTypePayload {
  name: string;
};

export type ILessonTypesResponse = IGenericListResponse<ILessonTypeListItem>;
