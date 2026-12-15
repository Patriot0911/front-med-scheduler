import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '@/hooks/redux';
import { authStatusSelector } from '@/hooks/redux/auth';
import LessonsService, { LessonsQueryKey } from '@/lib/services/lessons.service';

// under the /lessons/list key, so the lesson mutations that invalidate the lists refresh it too
const useLessonQuery = (lessonId: string | null) => {
  const authStatus = useAppSelector(authStatusSelector);

  return useQuery({
    queryKey: [LessonsQueryKey.List, 'lesson', lessonId],
    queryFn: () => LessonsService.getLesson(lessonId as string),
    enabled: !!lessonId && authStatus !== 'init',
    staleTime: 30 * 1000,
  });
};

export default useLessonQuery;
