import { useQuery } from '@tanstack/react-query';
import MeetingsService, { MeetingsQueryKey } from '@/lib/services/meetings.service';
import type { IMeetingsParams } from '@/interfaces/meetings/meeting';

const useCreatedMeetingsQuery = (params: IMeetingsParams, enabled = true) => {
  return useQuery({
    queryKey: [MeetingsQueryKey.Created, params],
    queryFn: () => MeetingsService.getCreated(params),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
}

export default useCreatedMeetingsQuery;
