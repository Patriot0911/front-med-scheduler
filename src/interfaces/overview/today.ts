import type { ILesson } from '../lessons/lesson';
import type { TOverviewRole } from '../stats/overview';

export interface ITodayLessonsListProps {
  role: TOverviewRole;
};

export interface ITodayLessonRowProps {
  lesson: ILesson;
  role: TOverviewRole;
  now: number;
  onOpen: (lesson: ILesson) => void;
};
