import type { IGenericListResponse } from '../shared/generic-response';
import type { IFilterParams } from '../shared/services';

/** `teacher`: /meetings, only for teacher profiles, edited by the author; `admin`: /admin/meetings */
export type TMeetingsSource = 'teacher' | 'admin';

export interface IMeetingRef {
  id: string;
  name: string;
};

/** A material approved at the meeting; without the url */
export interface IMeetingMaterialRef {
  id: string;
  title: string;
  disciplineId: string;
  disciplineName: string;
  departmentName: string;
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

/** The meeting a material was approved at; `meetingId` only when the meeting is visible to me */
export interface IMeetingApproval {
  meetingId: string | null;
  title: string;
  date: string;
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

export type IMeetingsResponse = IGenericListResponse<IMeeting>;
