import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { LessonsQueryKey } from '@/lib/services/lessons.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import LessonGroupsService, { LessonGroupsQueryKey } from '@/lib/services/lesson-groups.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import type { ICreateLessonSeriesPayload } from '@/interfaces/lessons/lesson';

const INVALIDATE_KEYS = [
  LessonsQueryKey.List,
  LessonsQueryKey.My,
  LessonsQueryKey.Admin,
  StatsQueryKey.Overview,
  LessonGroupsQueryKey.AdminList,
  LessonGroupsQueryKey.UsableList,
  LessonGroupsQueryKey.My,
  DictionaryQueryKey.LessonGroups,
];

const useCreateLessonSeriesMutation = (onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('lessons');
  return useDictionaryMutation<ICreateLessonSeriesPayload>({
    mutationFn: LessonGroupsService.createLessonSeries,
    invalidateKeys: INVALIDATE_KEYS,
    successMessage: t('form.seriesCreated'),
    onSuccess,
    form,
  });
}

export default useCreateLessonSeriesMutation;
