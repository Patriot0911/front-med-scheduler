import { useQuery } from '@tanstack/react-query';
import { MATERIALS_QUERY_KEYS, MATERIALS_SERVICES } from '@/lib/disciplines';
import type { TMaterialsSource } from '@/interfaces/disciplines/material';

const useDisciplineMaterialsQuery = (source: TMaterialsSource, disciplineId: string | null, enabled = true) => {
  return useQuery({
    queryKey: [MATERIALS_QUERY_KEYS[source], disciplineId],
    queryFn: () => MATERIALS_SERVICES[source].getMaterials(disciplineId!),
    staleTime: 30 * 1000,
    retry: false,
    enabled: enabled && !!disciplineId,
  });
}

export default useDisciplineMaterialsQuery;
