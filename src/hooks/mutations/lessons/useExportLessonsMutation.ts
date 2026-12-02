import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { saveBlob } from '@/lib/download';
import { getErrorMessage, getErrorStatusCode } from '@/lib/errors';
import { getExportFileName } from '@/lib/lessons-export';
import LessonsExportService from '@/lib/services/lessons-export.service';
import type { ICreateLessonExportPayload, TLessonsExportView } from '@/interfaces/lessons/export';

const useExportLessonsMutation = (view: TLessonsExportView) => {
  const { t, } = useTranslation(['export', 'common']);

  return useMutation<void, unknown, ICreateLessonExportPayload>({
    mutationFn: async (payload) => {
      const blob = await LessonsExportService.exportFile(view, payload);
      saveBlob(blob, getExportFileName(payload.params));
    },
    onSuccess: () => {
      toast.success(t('toasts.downloaded'));
    },
    onError: (error) => {
      const statusCode = getErrorStatusCode(error);
      if (statusCode === 400 || statusCode === 403) toast.error(getErrorMessage(error));
      else if (statusCode === 429) toast.error(t('errors.rateLimited'));
      else if (statusCode === 503) toast.error(t('errors.busy'));
      else toast.error(t('common:errors.generic'));
    },
  });
};

export default useExportLessonsMutation;
