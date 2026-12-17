import { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import { MEETING_LIST_KEYS } from '@/lib/meetings';

/** Every meeting list, the materials (`approvedAt`) and the Overview (`nextMeeting`) */
export const MEETINGS_INVALIDATE_KEYS: string[] = [
  ...MEETING_LIST_KEYS,
  DisciplinesQueryKey.Materials,
  DisciplinesQueryKey.AdminMaterials,
  StatsQueryKey.Overview,
];
