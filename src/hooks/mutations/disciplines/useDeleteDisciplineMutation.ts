import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { DISCIPLINES_SERVICES } from '@/lib/disciplines';
import type { IDiscipline, TDisciplinesSource } from '@/interfaces/disciplines/discipline';
import { DISCIPLINE_LESSONS_INVALIDATE_KEYS } from './disciplines-invalidate-keys';

const useDeleteDisciplineMutation = (source: TDisciplinesSource, onSuccess?: () => void) => {
  const { t, } = useTranslation('disciplines');

  return useDictionaryMutation<IDiscipline>({
    mutationFn: (discipline) => DISCIPLINES_SERVICES[source].delete(discipline.id),
    invalidateKeys: DISCIPLINE_LESSONS_INVALIDATE_KEYS,
    successMessage: t('deleted'),
    onSuccess,
  });
}

export default useDeleteDisciplineMutation;
