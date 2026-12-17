import { LessonTypesQueryKey } from '@/lib/services/lesson-types.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import { LessonsQueryKey } from '@/lib/services/lessons.service';

/** The types table, the type selects and filters, and lessons, which carry `lessonTypeName` */
export const LESSON_TYPES_INVALIDATE_KEYS: string[] = [
  LessonTypesQueryKey.LessonTypesList,
  DictionaryQueryKey.LessonTypes,
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
];
