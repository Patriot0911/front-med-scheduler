import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { saveBlob } from '@/lib/download';
import { formErrorsMeta } from '@/lib/errors';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { getExportFileName } from '@/lib/lessons-export';
import LessonsExportService from '@/lib/services/lessons-export.service';
import type { ICreateLessonExportPayload, TLessonsExportView } from '@/interfaces/lessons/export';

const useExportLessonsMutation = (view: TLessonsExportView, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('export');

  return useMutation<void, unknown, ICreateLessonExportPayload>({
    mutationFn: async (payload) => {
      const blob = await LessonsExportService.exportFile(view, payload);
      saveBlob(blob, getExportFileName(payload.params));
    },
    meta: formErrorsMeta(form),
    onSuccess: () => {
      toast.success(t('toasts.downloaded'));
    },
  });
};

export default useExportLessonsMutation;
