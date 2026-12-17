import { MaterialsQueryKey } from '@/lib/services/materials.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import { MEETING_LIST_KEYS } from '@/lib/meetings';

/** Every meeting list, the materials (their meeting links) and the Overview (`nextMeeting`) */
export const MEETINGS_INVALIDATE_KEYS: string[] = [
  ...MEETING_LIST_KEYS,
  MaterialsQueryKey.List,
  MaterialsQueryKey.AdminList,
  MaterialsQueryKey.Target,
  StatsQueryKey.Overview,
];
