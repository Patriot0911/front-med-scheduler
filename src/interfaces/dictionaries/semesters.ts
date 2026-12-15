import type { IGenericListResponse } from '../shared/generic-response';
import type { IFilterParams } from '../shared/services';
import type { ILessonRef } from '../lessons/lesson';

/** `dateFrom` / `dateTo` — `YYYY-MM-DD`, both days included */
export interface ISemester {
  id: string;
  name: string;
  dateFrom: string;
  dateTo: string;
};

export interface ISemesterListItem extends ISemester {
  lessonsCount: number;
};

export interface ISemestersListParams extends IFilterParams {
  dateFrom?: string;
  dateTo?: string;
};

export type ISemesterResponse = IGenericListResponse<ISemesterListItem>;

export interface ISemesterLessonShort {
  id: string;
  name: string;
  date: string;
  duration: number;
  lessonGroupName: string | null;
  studentGroups: ILessonRef[];
  semesterId: string | null;
};

/** The first 200 lessons by date and the total count */
export interface ILessonsSample {
  items: ISemesterLessonShort[];
  count: number;
};

export type TAttachLessons = { mode: 'all' } | { mode: 'selected'; lessonIds: string[] };

export interface ISemesterPayload {
  name: string;
  dateFrom: string;
  dateTo: string;
  attachLessons?: TAttachLessons;
};

export interface ISemesterSaveResult {
  semester: ISemester;
  attachedCount: number;
};

export interface ISemesterDeleteResult {
  semester: ISemester;
  detachedCount: number;
};

export interface ISemesterPreviewPayload {
  semesterId?: string;
  dateFrom: string;
  dateTo: string;
};

export interface ISemesterPreview {
  overlaps: ISemester[];
  /** Lessons of the semester whose day falls outside the new period; empty without `semesterId` */
  lessonsOutside: ILessonsSample;
  /** Lessons without a semester whose day falls inside the period */
  unassignedInside: ILessonsSample;
};

export interface ISemesterPeriodItem {
  id: string;
  dateFrom: string;
  dateTo: string;
};
