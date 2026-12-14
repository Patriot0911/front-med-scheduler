import { useQuery } from '@tanstack/react-query';
import LessonsService, { LessonsQueryKey } from '@/lib/services/lessons.service';
import type { ILessonsListParams } from '@/interfaces/lessons/lesson';
import type { TLessonsExportView } from '@/interfaces/lessons/export';

const COUNT_PAGE = { page: 1, pageSize: 1, };

const SOURCES = {
  department: {
    key: LessonsQueryKey.My,
    fetch: (params: ILessonsListParams) => LessonsService.getMyLessons({ ...params, ...COUNT_PAGE, scope: 'department', }),
  },
  admin: {
    key: LessonsQueryKey.Admin,
    fetch: (params: ILessonsListParams) => LessonsService.getAdminLessons({ ...params, ...COUNT_PAGE, }),
  },
} satisfies Record<TLessonsExportView, unknown>;

const useLessonsCountQuery = (view: TLessonsExportView, params: ILessonsListParams, enabled: boolean) => {
  const { key, fetch, } = SOURCES[view];
  return useQuery({
    queryKey: [key, 'count', view, params],
    queryFn: () => fetch(params),
    select: (data) => data.meta.count,
    enabled,
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
  });
};

export default useLessonsCountQuery;
