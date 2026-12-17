import { useQuery } from '@tanstack/react-query';
import AdminMaterialsService from '@/lib/services/admin-materials.service';
import { MaterialsQueryKey } from '@/lib/services/materials.service';
import type { IAdminMaterialsParams } from '@/interfaces/materials/material';

const useAdminMaterialsQuery = (params: IAdminMaterialsParams, enabled = true) => {
  return useQuery({
    queryKey: [MaterialsQueryKey.AdminList, params],
    queryFn: () => AdminMaterialsService.getMaterials(params),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
}

export default useAdminMaterialsQuery;
