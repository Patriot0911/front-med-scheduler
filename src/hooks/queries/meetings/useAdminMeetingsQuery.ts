import { useQuery } from '@tanstack/react-query';
import { MeetingsQueryKey } from '@/lib/services/meetings.service';
import AdminMeetingsService from '@/lib/services/admin-meetings.service';
import type { IAdminMeetingsParams } from '@/interfaces/meetings/meeting';

const useAdminMeetingsQuery = (params: IAdminMeetingsParams, enabled = true) => {
  return useQuery({
    queryKey: [MeetingsQueryKey.Admin, params],
    queryFn: () => AdminMeetingsService.getMeetings(params),
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
    enabled,
  });
}

export default useAdminMeetingsQuery;
