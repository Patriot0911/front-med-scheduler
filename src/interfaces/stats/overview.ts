import type { ISemester } from '../dictionaries/semesters';

export type TOverviewRole = 'teaching' | 'studying';

export interface INextLessonShort {
  id: string;
  name: string;
  date: string;
  duration: number;
};

export interface IOverviewRoleStats {
  nextLesson: INextLessonShort | null;
  weekLessons: number;
  todayLessons: number;
};

/** `null` — no teacher profile / no student profile or group */
export type IOverviewPersonalStats = Record<TOverviewRole, IOverviewRoleStats | null>;

export interface IOverviewStats {
  currentSemester: ISemester | null;
  semesterLessons: number | null;
  studentGroups: number;
  personal: IOverviewPersonalStats;
};

export interface IOverviewStatsParams {
  tz?: string;
};
