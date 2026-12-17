import { useQuery } from '@tanstack/react-query';
import DisciplinesService, { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import type { IDisciplinesParams } from '@/interfaces/disciplines/discipline';

const useDisciplinesQuery = (params: IDisciplinesParams, enabled = true) => {
  return useQuery({
    queryKey: [DisciplinesQueryKey.List, params],
    queryFn: () => DisciplinesService.getDisciplines(params),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
}

export default useDisciplinesQuery;
