import type { IGenericListResponse } from '../shared/generic-response';
import type { IFilterParams } from '../shared/services';

/** `teacher`: /materials, the teacher's library; `admin`: /admin/materials */
export type TMaterialsSource = 'teacher' | 'admin';

export type TMaterialLinkType = 'discipline' | 'lesson' | 'meeting';

export interface IMaterialDisciplineLink {
  id: string;
  name: string;
  departmentName: string;
  canUnlink: boolean;
};

export interface IMaterialLessonLink {
  id: string;
  /** ISO 8601; null — the lesson has no date */
  date: string | null;
  lessonTypeName: string;
  disciplineName: string | null;
  lessonGroupName: string | null;
  canUnlink: boolean;
};

export interface IMaterialMeetingLink {
  id: string;
  title: string;
  /** ISO 8601 */
  date: string;
  canUnlink: boolean;
};

export interface IMaterialLinks {
  disciplines: IMaterialDisciplineLink[];
  lessons: IMaterialLessonLink[];
  meetings: IMaterialMeetingLink[];
};

export interface IMaterial {
  id: string;
  title: string;
  /** Normalized https URL */
  url: string;
  description: string | null;
  /** null: added in the admin panel, or the author was deleted */
  createdByTeacherId: string | null;
  createdByTeacherName: string | null;
  createdAt: string;
  updatedAt: string;
  /** Edit and delete: the author (teachers) or `manage_materials` (admin panel) */
  canEdit: boolean;
  links: IMaterialLinks;
  /** Links whose target I can't see; always 0 in the admin panel */
  hiddenLinksCount: number;
};

export interface IMaterialLinkTarget {
  type: TMaterialLinkType;
  targetId: string;
};

export interface IMaterialPayload {
  title: string;
  url: string;
  description?: string | null;
};

export interface IMaterialCreatePayload extends IMaterialPayload {
  /** Links the new material atomically */
  link?: IMaterialLinkTarget;
};

export type TMaterialsScope = 'all' | 'own';

export interface IMaterialsParams extends IFilterParams {
  scope?: TMaterialsScope;
  disciplineIds?: string[];
  /** No link at all */
  unlinked?: boolean;
  /** Only together: materials not yet linked to this item */
  notLinkedToType?: TMaterialLinkType;
  notLinkedToId?: string;
};

export interface IMaterialsFilters {
  /** teachers.id */
  authorIds: string[];
  /** The author's department */
  departmentIds: string[];
  disciplineIds: string[];
  withoutAuthor: boolean;
  unlinked: boolean;
};

export type TMaterialsFilterKey = keyof IMaterialsFilters;

export interface IAdminMaterialsParams extends IFilterParams {
  /** teachers.id */
  authorIds?: string[];
  /** Department of the author */
  departmentIds?: string[];
  disciplineIds?: string[];
  withoutAuthor?: boolean;
  unlinked?: boolean;
};

export type IMaterialsResponse = IGenericListResponse<IMaterial>;
