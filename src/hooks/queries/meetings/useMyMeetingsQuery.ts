import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '@/hooks/redux';
import { authStatusSelector } from '@/hooks/redux/auth';
import MeetingsService, { MeetingsQueryKey } from '@/lib/services/meetings.service';
import type { IMyMeetingsParams } from '@/interfaces/meetings/meeting';

/** Meetings of the calendar range, visible to me */
const useMyMeetingsQuery = (params: IMyMeetingsParams, enabled = true) => {
  const authStatus = useAppSelector(authStatusSelector);

  return useQuery({
    queryKey: [MeetingsQueryKey.My, params],
    queryFn: () => MeetingsService.getMy(params),
    enabled: enabled && authStatus === 'authenticated',
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
  });
}

export default useMyMeetingsQuery;
