import type { ILessonsFilters, ILessonsViewConfig, TLessonsView } from '@/interfaces/lessons/filters';

export const DEFAULT_LESSON_DURATION = 90;

export const EMPTY_LESSONS_FILTERS: ILessonsFilters = {
  lessonGroupIds: [],
  teacherIds: [],
  studentGroupIds: [],
  groupTagIds: [],
  departmentIds: [],
  semesterIds: [],
  lessonTypeIds: [],
  disciplineIds: [],
  visibility: '',
};

export const LESSONS_VIEWS: Record<TLessonsView, ILessonsViewConfig> = {
  study: {
    source: 'my',
    scope: 'studying',
    filters: ['lessonGroupIds', 'lessonTypeIds', 'disciplineIds', 'teacherIds', 'semesterIds'],
  },
  teaching: {
    source: 'my',
    scope: 'teaching',
    canCreate: true,
    showsMeetings: true,
    filters: ['lessonGroupIds', 'lessonTypeIds', 'disciplineIds', 'studentGroupIds', 'groupTagIds', 'semesterIds', 'visibility'],
  },
  department: {
    source: 'my',
    scope: 'department',
    canCreate: true,
    filters: ['lessonGroupIds', 'lessonTypeIds', 'disciplineIds', 'teacherIds', 'studentGroupIds', 'groupTagIds', 'semesterIds', 'visibility'],
  },
  all: {
    source: 'list',
    filters: ['lessonTypeIds', 'disciplineIds', 'teacherIds', 'studentGroupIds', 'departmentIds'],
  },
  admin: {
    source: 'admin',
    canCreate: true,
    filters: ['lessonGroupIds', 'lessonTypeIds', 'disciplineIds', 'teacherIds', 'studentGroupIds', 'groupTagIds', 'departmentIds', 'semesterIds'],
  },
};
