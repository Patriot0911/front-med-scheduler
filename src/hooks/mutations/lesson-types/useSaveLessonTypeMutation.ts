import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import LessonTypesService from '@/lib/services/lesson-types.service';
import type { ILessonTypePayload } from '@/interfaces/dictionaries/lesson-types';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { LESSON_TYPES_INVALIDATE_KEYS } from './lesson-types-invalidate-keys';

/** Creates a lesson type, or renames the one with `lessonTypeId` */
const useSaveLessonTypeMutation = (lessonTypeId: string | null, onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('dictionaries');
  return useDictionaryMutation<ILessonTypePayload>({
    mutationFn: (payload) => (lessonTypeId
      ? LessonTypesService.editLessonType(lessonTypeId, payload)
      : LessonTypesService.createLessonType(payload)),
    invalidateKeys: LESSON_TYPES_INVALIDATE_KEYS,
    successMessage: lessonTypeId ? t('lessonTypes.updated') : t('lessonTypes.created'),
    onSuccess,
    form,
  });
}

export default useSaveLessonTypeMutation;
