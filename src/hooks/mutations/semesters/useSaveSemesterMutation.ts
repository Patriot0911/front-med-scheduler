import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import type { FieldValues } from 'react-hook-form';
import SemestersService from '@/lib/services/semesters.service';
import { formErrorsMeta, formErrorsTarget } from '@/lib/errors';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import type { ISemesterPayload } from '@/interfaces/dictionaries/semesters';
import { SEMESTERS_INVALIDATE_KEYS } from './semesters-invalidate-keys';

interface ISaveSemesterVariables {
  semesterId?: string;
  payload: ISemesterPayload;
};

const useSaveSemesterMutation = <TForm extends FieldValues>(onSuccess?: () => void, form?: IServerErrorsTarget<TForm>) => {
  const { t, } = useTranslation('dictionaries');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ semesterId, payload, }: ISaveSemesterVariables) => semesterId
      ? SemestersService.editSemester(semesterId, payload)
      : SemestersService.createSemester(payload),
    meta: formErrorsMeta(form && formErrorsTarget(form)),
    onSuccess: async ({ attachedCount, }, { semesterId, }) => {
      await Promise.all(
        SEMESTERS_INVALIDATE_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key], }))
      );
      toast.success(semesterId ? t('semesters.updated') : t('semesters.created'));
      if (attachedCount > 0) {
        toast.success(t('semesters.attached', { count: attachedCount, }));
      }
      onSuccess?.();
    },
  });
};

export default useSaveSemesterMutation;
