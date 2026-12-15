import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import LessonsService, { LessonsQueryKey } from '@/lib/services/lessons.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import { LessonGroupsQueryKey } from '@/lib/services/lesson-groups.service';
import type { TLessonsSource } from '@/interfaces/lessons/filters';
import type { IEditLessonPayload } from '@/interfaces/lessons/lesson';

const INVALIDATE_KEYS = [
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
  StatsQueryKey.Overview,
  LessonGroupsQueryKey.AdminList,
  LessonGroupsQueryKey.UsableList,
];

/** The admin panel edits through /admin/lessons, every other view through the teacher domain */
const useEditLessonMutation = (source: TLessonsSource, onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('lessons');
  return useDictionaryMutation<{ lessonId: string; payload: IEditLessonPayload }>({
    mutationFn: ({ lessonId, payload, }) => (source === 'admin'
      ? LessonsService.editAdminLesson(lessonId, payload)
      : LessonsService.editLesson(lessonId, payload)),
    invalidateKeys: INVALIDATE_KEYS,
    successMessage: t('form.saved'),
    onSuccess,
    form,
  });
}

export default useEditLessonMutation;
