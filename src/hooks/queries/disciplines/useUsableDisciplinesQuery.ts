import { useQuery } from '@tanstack/react-query';
import DisciplinesService, { DisciplinesQueryKey } from '@/lib/services/disciplines.service';

const useUsableDisciplinesQuery = (enabled = true) => {
  return useQuery({
    queryKey: [DisciplinesQueryKey.Usable],
    queryFn: DisciplinesService.getUsable,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

export default useUsableDisciplinesQuery;
