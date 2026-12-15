import { useMutation } from '@tanstack/react-query';
import SemestersService from '@/lib/services/semesters.service';
import { mergeSemesterPreviews } from '@/lib/semesters';
import type { ISemesterPeriodItem } from '@/interfaces/dictionaries/semesters';

const usePreviewSemesterPeriodsMutation = () => {
  return useMutation({
    mutationFn: async (items: ISemesterPeriodItem[]) => {
      const previews = await Promise.all(items.map(({ id, dateFrom, dateTo, }) => (
        SemestersService.preview({ semesterId: id, dateFrom, dateTo, })
      )));
      return mergeSemesterPreviews(previews, items.map(({ id, }) => id));
    },
  });
};

export default usePreviewSemesterPeriodsMutation;
