import type { TLessonsView } from './filters';
import type { TLessonGroupsSource } from './lesson-group';

/** Lessons of a teacher's own pages: /teaching and the head's /department/schedule */
export type TTeacherLessonsView = Extract<TLessonsView, 'teaching' | 'department'>;

export interface ITeacherLessonsPanelProps {
  view: TTeacherLessonsView;
};

export type TLessonsListTab = 'lessons' | 'lesson-groups';

export interface ILessonsListPanelProps {
  view: TLessonsView;
  canEdit: boolean;
  groupsSource: TLessonGroupsSource;
  canManageGroups: boolean;
  /** Query parameter of the lessons / lesson groups switch */
  tabParam: string;
};
