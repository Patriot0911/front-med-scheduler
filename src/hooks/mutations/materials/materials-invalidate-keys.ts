import { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import { MaterialsQueryKey } from '@/lib/services/materials.service';
import { MEETING_LIST_KEYS } from '@/lib/meetings';

/** Every list of materials, both discipline tables (`materialsCount`) and the meetings (`materials`) */
export const MATERIALS_INVALIDATE_KEYS: string[] = [
  MaterialsQueryKey.List,
  MaterialsQueryKey.AdminList,
  MaterialsQueryKey.Target,
  DisciplinesQueryKey.List,
  DisciplinesQueryKey.AdminList,
  ...MEETING_LIST_KEYS,
];
