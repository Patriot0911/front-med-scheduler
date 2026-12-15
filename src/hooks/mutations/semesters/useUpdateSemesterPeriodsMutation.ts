import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import SemestersService from '@/lib/services/semesters.service';
import { SEMESTERS_INVALIDATE_KEYS } from './semesters-invalidate-keys';

const useUpdateSemesterPeriodsMutation = (onSuccess?: () => void) => {
  const { t, } = useTranslation('dictionaries');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: SemestersService.updatePeriods,
    onSuccess: async () => {
      await Promise.all(
        SEMESTERS_INVALIDATE_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key], }))
      );
      toast.success(t('semesters.editor.periodsUpdated'));
      onSuccess?.();
    },
  });
};

export default useUpdateSemesterPeriodsMutation;
