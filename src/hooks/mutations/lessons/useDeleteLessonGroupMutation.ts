import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import LessonGroupsService from '@/lib/services/lesson-groups.service';
import { LESSON_GROUPS_INVALIDATE_KEYS } from './lesson-groups-invalidate-keys';

const useDeleteLessonGroupMutation = (onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('lessons');
  return useDictionaryMutation<{ lessonGroupId: string; withLessons: boolean }>({
    mutationFn: ({ lessonGroupId, withLessons, }) => LessonGroupsService.deleteAdminLessonGroup(lessonGroupId, withLessons),
    invalidateKeys: LESSON_GROUPS_INVALIDATE_KEYS,
    successMessage: t('groups.deleted'),
    onSuccess,
    form,
  });
}

export default useDeleteLessonGroupMutation;
