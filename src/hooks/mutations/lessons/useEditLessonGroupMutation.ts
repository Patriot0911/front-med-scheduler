import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import LessonGroupsService from '@/lib/services/lesson-groups.service';
import type { IEditLessonGroupPayload } from '@/interfaces/lessons/lesson-group';
import { LESSON_GROUPS_INVALIDATE_KEYS } from './lesson-groups-invalidate-keys';

const useEditLessonGroupMutation = (onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('lessons');
  return useDictionaryMutation<{ lessonGroupId: string; payload: IEditLessonGroupPayload }>({
    mutationFn: ({ lessonGroupId, payload, }) => LessonGroupsService.editAdminLessonGroup(lessonGroupId, payload),
    invalidateKeys: LESSON_GROUPS_INVALIDATE_KEYS,
    successMessage: t('groups.saved'),
    onSuccess,
    form,
  });
}

export default useEditLessonGroupMutation;
