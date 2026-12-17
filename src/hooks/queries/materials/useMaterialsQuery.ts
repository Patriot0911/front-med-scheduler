import { useQuery } from '@tanstack/react-query';
import MaterialsService, { MaterialsQueryKey } from '@/lib/services/materials.service';
import type { IMaterialsParams } from '@/interfaces/materials/material';

const useMaterialsQuery = (params: IMaterialsParams, enabled = true) => {
  return useQuery({
    queryKey: [MaterialsQueryKey.List, params],
    queryFn: () => MaterialsService.getMaterials(params),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
}

export default useMaterialsQuery;
