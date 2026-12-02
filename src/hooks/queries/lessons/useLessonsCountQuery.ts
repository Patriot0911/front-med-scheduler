import { useQuery } from '@tanstack/react-query';
import LessonsService, { LessonsQueryKey } from '@/lib/services/lessons.service';
import type { ILessonsListParams } from '@/interfaces/lessons/lesson';

const useLessonsCountQuery = (params: ILessonsListParams, enabled: boolean) => useQuery({
  queryKey: [LessonsQueryKey.List, 'count', params],
  queryFn: () => LessonsService.getLessons({ ...params, page: 1, pageSize: 1, }),
  select: (data) => data.meta.count,
  enabled,
  placeholderData: (prev) => prev,
  staleTime: 30 * 1000,
});

export default useLessonsCountQuery;
