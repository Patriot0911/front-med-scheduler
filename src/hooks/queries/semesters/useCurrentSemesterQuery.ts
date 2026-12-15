import { useQuery } from '@tanstack/react-query';
import SemestersService, { SemestersQueryKey } from '@/lib/services/semesters.service';

const useCurrentSemesterQuery = (enabled = true) => {
  return useQuery({
    queryKey: [SemestersQueryKey.Current],
    queryFn: SemestersService.getCurrent,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
};

export default useCurrentSemesterQuery;
