import { useQuery } from '@tanstack/react-query';
import { MeetingsQueryKey } from '@/lib/services/meetings.service';
import { MEETINGS_SERVICES } from '@/lib/meetings';
import type { TMeetingsSource } from '@/interfaces/meetings/meeting';

const useMeetingQuery = (source: TMeetingsSource, id: string | undefined, enabled = true) => {
  return useQuery({
    queryKey: [MeetingsQueryKey.Meeting, source, id],
    queryFn: () => MEETINGS_SERVICES[source].getMeeting(id!),
    staleTime: 30 * 1000,
    retry: false,
    enabled: enabled && !!id,
  });
}

export default useMeetingQuery;
