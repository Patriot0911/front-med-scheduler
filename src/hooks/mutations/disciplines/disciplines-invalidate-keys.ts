import { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import { LessonsQueryKey } from '@/lib/services/lessons.service';

/** Both discipline tables, the lesson form's options and the filters */
export const DISCIPLINES_INVALIDATE_KEYS: string[] = [
  DisciplinesQueryKey.List,
  DisciplinesQueryKey.AdminList,
  DisciplinesQueryKey.Usable,
  DictionaryQueryKey.Disciplines,
];

/** A renamed or deleted discipline also changes lessons, which carry `disciplineName` */
export const DISCIPLINE_LESSONS_INVALIDATE_KEYS: string[] = [
  ...DISCIPLINES_INVALIDATE_KEYS,
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
];
