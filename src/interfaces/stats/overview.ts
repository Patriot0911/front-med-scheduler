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

export interface IOverviewNextMeeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  meetingUrl: string | null;
};

export interface ICompletedStats {
  lessons: number;
};

export interface ICompletedTeachingStats extends ICompletedStats {
  minutes: number;
};

export interface IOverviewTeachingStats extends IOverviewRoleStats {
  departmentName: string | null;
  isHeadOfDepartment: boolean;
  /** The nearest upcoming meeting visible to me */
  nextMeeting: IOverviewNextMeeting | null;
  completed: {
    month: ICompletedTeachingStats;
    year: ICompletedTeachingStats;
  };
};

export interface IOverviewStudyingStats extends IOverviewRoleStats {
  groupName: string;
  studyYear: string;
  isGroupMonitor: boolean;
  completed: {
    month: ICompletedStats;
    year: ICompletedStats;
  };
};

/** `null` — no teacher profile / no student profile or group */
export interface IOverviewPersonalStats {
  teaching: IOverviewTeachingStats | null;
  studying: IOverviewStudyingStats | null;
};

export interface IOverviewStats {
  currentSemester: ISemester | null;
  semesterLessons: number | null;
  studentGroups: number;
  teachers: number;
  personal: IOverviewPersonalStats;
};

export interface IOverviewStatsParams {
  tz?: string;
};
