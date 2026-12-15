import { useQuery } from '@tanstack/react-query';
import SemestersService, { SemestersQueryKey } from '@/lib/services/semesters.service';

export const SEMESTERS_IN_PERIOD_PAGE_SIZE = 100;

/** Semesters overlapping the period, with their lesson counts */
const useSemestersInPeriodQuery = (dateFrom: string, dateTo: string, enabled = true) => {
  return useQuery({
    queryKey: [SemestersQueryKey.SemestersList, 'period', dateFrom, dateTo],
    queryFn: () => SemestersService.getSemesters({
      page: 1,
      pageSize: SEMESTERS_IN_PERIOD_PAGE_SIZE,
      dateFrom,
      dateTo,
    }),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
};

export default useSemestersInPeriodQuery;
