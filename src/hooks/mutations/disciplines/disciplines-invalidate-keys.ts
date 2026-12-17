import { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import { LessonsQueryKey } from '@/lib/services/lessons.service';
import { MEETING_LIST_KEYS } from '@/lib/meetings';

/** Both discipline tables, my disciplines, the lesson form's options and the filters */
export const DISCIPLINES_INVALIDATE_KEYS: string[] = [
  DisciplinesQueryKey.List,
  DisciplinesQueryKey.AdminList,
  DisciplinesQueryKey.Usable,
  DisciplinesQueryKey.My,
  DictionaryQueryKey.Disciplines,
];

/** A renamed or deleted discipline also changes lessons and approved materials of meetings, which carry `disciplineName` */
export const DISCIPLINE_LESSONS_INVALIDATE_KEYS: string[] = [
  ...DISCIPLINES_INVALIDATE_KEYS,
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
  ...MEETING_LIST_KEYS,
];

/** Materials of both domains, every list that shows `materialsCount` and the meetings they are approved at */
export const MATERIALS_INVALIDATE_KEYS: string[] = [
  ...MEETING_LIST_KEYS,
  DisciplinesQueryKey.Materials,
  DisciplinesQueryKey.AdminMaterials,
  DisciplinesQueryKey.My,
  DisciplinesQueryKey.List,
  DisciplinesQueryKey.AdminList,
];
