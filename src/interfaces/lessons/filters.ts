import type { ReactNode } from 'react';
import type { ILesson, ILessonsListParams, LessonVisibility, TLessonScope } from './lesson';

export interface ILessonsFilters {
  lessonGroupIds: string[];
  teacherIds: string[];
  studentGroupIds: string[];
  groupTagIds: string[];
  departmentIds: string[];
  semesterIds: string[];
  lessonTypeIds: string[];
  disciplineIds: string[];
  visibility: LessonVisibility | '';
};

export type TLessonsFilterKey = keyof ILessonsFilters;
export type TLessonsListFilterKey = Exclude<TLessonsFilterKey, 'visibility'>;

export type TLessonsView = 'study' | 'teaching' | 'department' | 'all' | 'admin';

/** list: /lessons/list (everything the user may see), my: /lessons/my with a scope, admin: /admin/lessons */
export type TLessonsSource = 'list' | 'my' | 'admin';

export interface ILessonsViewConfig {
  source: TLessonsSource;
  scope?: TLessonScope;
  filters: readonly TLessonsFilterKey[];
  /** Lessons can be added here (with `canEdit` of the browser): a button and a click on the calendar */
  canCreate?: boolean;
  /** The calendar also shows my meetings (`GET /meetings/my`) */
  showsMeetings?: boolean;
};

export type TLessonsMode = 'calendar' | 'list';

export interface ILessonsBrowserProps {
  view: TLessonsView;
  mode?: TLessonsMode;
  /** Lessons can be edited here at all (each one still by its canEdit); false e.g. for a read-only admin */
  canEdit?: boolean;
};

export interface ILessonsModeSwitchProps {
  value: TLessonsMode;
  onChange: (mode: TLessonsMode) => void;
};

export interface ILessonsTableProps {
  view: TLessonsView;
  /** Filters, search and date bounds; the table adds the page */
  params: ILessonsListParams;
  page: number;
  onPageChange: (page: number) => void;
  onEdit?: (lesson: ILesson) => void;
};

export interface ILessonsToolbarProps {
  filterKeys: readonly TLessonsFilterKey[];
  search: string;
  onSearchChange: (search: string) => void;
  filters: ILessonsFilters;
  onFiltersApply: (filters: ILessonsFilters) => void;
  /** Shows the «Export» button */
  onExport?: () => void;
  /** Extra controls in the toolbar row, e.g. view-specific switches */
  children?: ReactNode;
};
