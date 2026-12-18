import type { IGenericListResponse } from '../shared/generic-response';
import type { IFilterParams } from '../shared/services';

/** `teacher`: /meetings, only for teacher profiles, edited by the author; `admin`: /admin/meetings */
export type TMeetingsSource = 'teacher' | 'admin';

export interface IMeetingRef {
  id: string;
  name: string;
};

/** A material linked to the meeting; the full data is in `GET /meetings/:id/materials` */
export interface IMeetingMaterialRef {
  id: string;
  title: string;
};

export interface IMeeting {
  id: string;
  title: string;
  /** ISO 8601, the start */
  date: string;
  /** Minutes */
  duration: number;
  /** Normalized https URL */
  meetingUrl: string | null;
  notes: string | null;
  /** null: created in the admin panel, or the author was deleted */
  createdByTeacherId: string | null;
  createdByTeacherName: string | null;
  departments: IMeetingRef[];
  /** teachers.id */
  teachers: IMeetingRef[];
  materials: IMeetingMaterialRef[];
  /** Edit and delete */
  canEdit: boolean;
};

export interface IMeetingPayload {
  title: string;
  date: string;
  duration: number;
  meetingUrl: string | null;
  notes: string | null;
  departmentIds: string[];
  teacherIds: string[];
  materialIds: string[];
};

/** `[from, to)`, at most 62 days */
export interface IMyMeetingsParams {
  from: string;
  to: string;
};

export interface IMeetingsParams extends IFilterParams {
  dateFrom?: string;
  dateTo?: string;
};

export interface IAdminMeetingsParams extends IMeetingsParams {
  departmentIds?: string[];
};

export interface IMeetingsFilters {
  dateFrom: Date | null;
  dateTo: Date | null;
  departmentIds: string[];
};

export type IMeetingsResponse = IGenericListResponse<IMeeting>;
