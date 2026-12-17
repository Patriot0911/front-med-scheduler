import { useQuery } from '@tanstack/react-query';
import DisciplinesService, { DisciplinesQueryKey } from '@/lib/services/disciplines.service';

const useMyDisciplinesQuery = (enabled = true) => {
  return useQuery({
    queryKey: [DisciplinesQueryKey.My],
    queryFn: DisciplinesService.getMy,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

export default useMyDisciplinesQuery;
