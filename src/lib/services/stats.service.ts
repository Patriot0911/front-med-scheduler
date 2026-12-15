import type { IOverviewStats, IOverviewStatsParams } from '@/interfaces/stats/overview';
import { apiClient } from '../axios';

export enum StatsQueryKey {
  Overview = 'statsOverview',
};

class StatsService {
  static async getOverview(params: IOverviewStatsParams): Promise<IOverviewStats> {
    return apiClient.get('/stats/overview', { params, });
  }
}

export default StatsService;
