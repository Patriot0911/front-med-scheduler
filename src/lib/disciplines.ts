import DisciplinesService from '@/lib/services/disciplines.service';
import AdminDisciplinesService from '@/lib/services/admin-disciplines.service';
import type { TDisciplinesSource } from '@/interfaces/disciplines/discipline';

type TDisciplinesMutations = Pick<typeof DisciplinesService, 'rename' | 'setTeachers' | 'delete'>;

export const DISCIPLINES_SERVICES: Record<TDisciplinesSource, TDisciplinesMutations> = {
  department: DisciplinesService,
  admin: AdminDisciplinesService,
};

export const isSameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** A discipline shown outside its department: «Name — Department» */
export const formatDisciplineLabel = (name: string, departmentName: string | null) =>
  departmentName ? `${name} — ${departmentName}` : name;
