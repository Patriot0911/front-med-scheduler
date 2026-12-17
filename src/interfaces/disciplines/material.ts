import type { IMeetingApproval } from '../meetings/meeting';

/** `teacher`: /disciplines/:id/materials, rights from the discipline's teachers and its head; `admin`: /admin/disciplines/:id/materials */
export type TMaterialsSource = 'teacher' | 'admin';

export interface IMaterial {
  id: string;
  disciplineId: string;
  title: string;
  /** Normalized https URL */
  url: string;
  description: string | null;
  /** null: added in the admin panel, or the author was deleted */
  createdByTeacherId: string | null;
  createdByTeacherName: string | null;
  createdAt: string;
  updatedAt: string;
  /** Edit and delete */
  canEdit: boolean;
  /** The meeting it was approved at */
  approvedAt: IMeetingApproval | null;
};

export interface IMaterialPayload {
  title: string;
  url: string;
  description?: string | null;
};

/** A discipline I teach */
export interface IMyDiscipline {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  materialsCount: number;
};
