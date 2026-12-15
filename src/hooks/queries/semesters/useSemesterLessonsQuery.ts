import { useQuery } from '@tanstack/react-query';
import LessonsService, { LessonsQueryKey } from '@/lib/services/lessons.service';

export const SEMESTER_LESSONS_PAGE_SIZE = 100;

/** The first lessons linked to the semester, from the admin list (`meta.count` — all of them) */
const useSemesterLessonsQuery = (semesterId: string | null, enabled = true) => {
  return useQuery({
    queryKey: [LessonsQueryKey.Admin, 'semester', semesterId],
    queryFn: () => LessonsService.getAdminLessons({
      semesterIds: [semesterId as string],
      page: 1,
      pageSize: SEMESTER_LESSONS_PAGE_SIZE,
    }),
    staleTime: 30 * 1000,
    enabled: enabled && !!semesterId,
  });
};

export default useSemesterLessonsQuery;
