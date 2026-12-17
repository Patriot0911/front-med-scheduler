import type { IModalBaseProps } from '../shared/modal';
import type { ILessonsFilters, TLessonsFilterKey, TLessonsView } from './filters';
import type { LessonVisibility } from './lesson';

export enum LessonExportKind {
  FilteredList = 'filtered_list',
};

export enum LessonExportScope {
  Department = 'department',
};

export type TLessonsExportView = Extract<TLessonsView, 'department' | 'admin'>;

export enum LessonExportColumn {
  Date = 'date',
  StartTime = 'startTime',
  EndTime = 'endTime',
  Duration = 'duration',
  Name = 'name',
  LessonType = 'lessonType',
  Discipline = 'discipline',
  LessonGroup = 'lessonGroup',
  Teachers = 'teachers',
  StudentGroups = 'studentGroups',
  Departments = 'departments',
  Visibility = 'visibility',
  Note = 'note',
};

export type TExportLocale = 'uk' | 'en';

export interface ILessonExportParams {
  dateFrom: string;
  dateTo: string;
  search?: string;
  teacherIds?: string[];
  studentGroupIds?: string[];
  groupTagIds?: string[];
  departmentIds?: string[];
  lessonGroupIds?: string[];
  semesterIds?: string[];
  lessonTypeIds?: string[];
  disciplineIds?: string[];
  withoutLessonGroup?: boolean;
  visibility?: LessonVisibility;
  /** Order of the columns in the file */
  columns?: LessonExportColumn[];
  tz?: string;
  locale?: TExportLocale;
};

export interface ICreateLessonExportPayload {
  kind: LessonExportKind;
  scope?: LessonExportScope;
  params: ILessonExportParams;
};

export interface ILessonsExportConfig {
  kinds: LessonExportKind[];
};

export interface IExportPeriod {
  from: Date;
  to: Date;
};

export type TExportPeriodPresetKey = 'thisWeek' | 'thisMonth' | 'visibleRange';

export interface IExportPeriodPreset {
  key: TExportPeriodPresetKey;
  /** null: the preset does not apply here, e.g. no visible calendar range */
  getPeriod: (visiblePeriod: IExportPeriod | null) => IExportPeriod | null;
};

export interface ILessonsExportModalProps extends IModalBaseProps {
  view: TLessonsExportView;
  kinds: LessonExportKind[];
  filterKeys: readonly TLessonsFilterKey[];
  filters: ILessonsFilters;
  search: string;
  /** Days shown by the calendar, for the «visible range» preset */
  visiblePeriod: IExportPeriod | null;
};

export type ILessonsExportFormProps = Omit<ILessonsExportModalProps, 'isOpen'>;
