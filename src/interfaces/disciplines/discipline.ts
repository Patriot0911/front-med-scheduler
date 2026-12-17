import type { IGenericListResponse } from '../shared/generic-response';
import type { IFilterParams } from '../shared/services';

/** `department`: /disciplines, rights from heading the discipline's department; `admin`: /admin/disciplines */
export type TDisciplinesSource = 'department' | 'admin';

export interface IDisciplineTeacher {
  /** teachers.id */
  id: string;
  name: string;
  departmentId: string | null;
  departmentName: string | null;
};

export interface IDiscipline {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  /** null: created in the admin panel, or the author was deleted */
  createdByTeacherId: string | null;
  createdByTeacherName: string | null;
  teachers: IDisciplineTeacher[];
  lessonsCount: number;
  materialsCount: number;
  /** Rename, change the teachers, delete */
  canEdit: boolean;
};

export interface IDisciplineDictionaryItem {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
};

export interface IDisciplinePayload {
  name: string;
  teacherIds?: string[];
};

export interface IAdminDisciplinePayload extends IDisciplinePayload {
  departmentId: string;
};

export type IDisciplineRenamePayload = Pick<IDisciplinePayload, 'name'>;

export interface IDisciplineTeachersPayload {
  teacherIds: string[];
};

export type IDisciplinesParams = IFilterParams;

export interface IAdminDisciplinesParams extends IDisciplinesParams {
  departmentIds?: string[];
};

export type IDisciplinesResponse = IGenericListResponse<IDiscipline>;
