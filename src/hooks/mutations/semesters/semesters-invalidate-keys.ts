import { SemestersQueryKey } from '@/lib/services/semesters.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import { LessonsQueryKey } from '@/lib/services/lessons.service';

/** Semester lists, labels and the current one, plus lessons, whose semester changes on attach / delete */
export const SEMESTERS_INVALIDATE_KEYS: string[] = [
  SemestersQueryKey.SemestersList,
  SemestersQueryKey.Semester,
  SemestersQueryKey.Current,
  DictionaryQueryKey.Semesters,
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
];
