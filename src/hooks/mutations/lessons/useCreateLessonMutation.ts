import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import LessonsService, { LessonsQueryKey } from '@/lib/services/lessons.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import { LessonGroupsQueryKey } from '@/lib/services/lesson-groups.service';
import type { ICreateLessonPayload } from '@/interfaces/lessons/lesson';
import type { TLessonsSource } from '@/interfaces/lessons/filters';

// every lessons view, and the lesson counts / periods of the groups
const INVALIDATE_KEYS = [
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
  StatsQueryKey.Overview,
  LessonGroupsQueryKey.AdminList,
  LessonGroupsQueryKey.UsableList,
];

const useCreateLessonMutation = (source: TLessonsSource, onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('lessons');
  return useDictionaryMutation<ICreateLessonPayload>({
    mutationFn: (payload) => (source === 'admin' ? LessonsService.createAdminLesson(payload) : LessonsService.createLesson(payload)),
    invalidateKeys: INVALIDATE_KEYS,
    successMessage: t('form.created'),
    onSuccess,
    form,
  });
}

export default useCreateLessonMutation;
