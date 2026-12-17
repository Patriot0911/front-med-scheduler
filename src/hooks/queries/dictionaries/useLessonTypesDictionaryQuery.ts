import { useQuery } from '@tanstack/react-query';
import DictionariesService, { DictionaryQueryKey } from '@/lib/services/dictionaries.service';

const useLessonTypesDictionaryQuery = (enabled = true) => {
  return useQuery({
    queryKey: [DictionaryQueryKey.LessonTypes],
    queryFn: DictionariesService.getLessonTypes,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

export default useLessonTypesDictionaryQuery;
