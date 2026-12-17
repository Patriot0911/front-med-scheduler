import DisciplinesService, { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import AdminDisciplinesService from '@/lib/services/admin-disciplines.service';
import type { TDisciplinesSource } from '@/interfaces/disciplines/discipline';
import type { TMaterialsSource } from '@/interfaces/disciplines/material';

type TDisciplinesMutations = Pick<typeof DisciplinesService, 'rename' | 'setTeachers' | 'delete'>;

export const DISCIPLINES_SERVICES: Record<TDisciplinesSource, TDisciplinesMutations> = {
  department: DisciplinesService,
  admin: AdminDisciplinesService,
};

type TMaterialsService = Pick<typeof DisciplinesService, 'getMaterials' | 'createMaterial' | 'editMaterial' | 'deleteMaterial'>;

export const MATERIALS_SERVICES: Record<TMaterialsSource, TMaterialsService> = {
  teacher: DisciplinesService,
  admin: AdminDisciplinesService,
};

export const MATERIALS_QUERY_KEYS: Record<TMaterialsSource, DisciplinesQueryKey> = {
  teacher: DisciplinesQueryKey.Materials,
  admin: DisciplinesQueryKey.AdminMaterials,
};

/** Same limit as the API's `materials-limit-reached` */
export const MAX_DISCIPLINE_MATERIALS = 200;

export const isSameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** A discipline shown outside its department: «Name — Department» */
export const formatDisciplineLabel = (name: string, departmentName: string | null) =>
  departmentName ? `${name} — ${departmentName}` : name;
