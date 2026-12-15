import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '@/hooks/redux';
import { authStatusSelector } from '@/hooks/redux/auth';
import StatsService, { StatsQueryKey } from '@/lib/services/stats.service';

const useOverviewStatsQuery = () => {
  const authStatus = useAppSelector(authStatusSelector);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return useQuery({
    queryKey: [StatsQueryKey.Overview, tz],
    queryFn: () => StatsService.getOverview({ tz, }),
    enabled: authStatus === 'authenticated',
    staleTime: 5 * 60 * 1000,
  });
};

export default useOverviewStatsQuery;
