import { useQuery } from '@tanstack/react-query';
import MaterialsService, { MaterialsQueryKey } from '@/lib/services/materials.service';
import type { IMaterialLinkTarget } from '@/interfaces/materials/material';

const useTargetMaterialsQuery = (target: IMaterialLinkTarget, enabled = true) => {
  return useQuery({
    queryKey: [MaterialsQueryKey.Target, target.type, target.targetId],
    queryFn: () => MaterialsService.getByTarget(target),
    staleTime: 30 * 1000,
    retry: false,
    enabled,
  });
}

export default useTargetMaterialsQuery;
