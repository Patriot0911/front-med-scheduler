import type {
  IMeeting,
  IMeetingPayload,
  IMeetingsParams,
  IMeetingsResponse,
  IMyMeetingsParams,
} from '@/interfaces/meetings/meeting';
import { apiClient } from '../axios';

export enum MeetingsQueryKey {
  My = 'meetingsMy',
  Created = 'meetingsCreated',
  Meeting = 'meeting',
  Admin = 'adminMeetings',
};

/** Meetings of the teachers' domain: visible to their participants and author, edited by the author */
class MeetingsService {
  /** Visible to me and overlapping `[from, to)`; empty without a teacher profile */
  static async getMy(params: IMyMeetingsParams): Promise<IMeeting[]> {
    return apiClient.get('/meetings/my', { params, });
  }

  static async getCreated(params: IMeetingsParams): Promise<IMeetingsResponse> {
    return apiClient.get('/meetings/created', { params, });
  }

  static async getMeeting(id: string): Promise<IMeeting> {
    return apiClient.get(`/meetings/${id}`);
  }

  static async create(payload: IMeetingPayload): Promise<IMeeting> {
    return apiClient.post('/meetings', payload);
  }

  /** Replaces every field and the participants */
  static async edit(id: string, payload: IMeetingPayload): Promise<IMeeting> {
    return apiClient.put(`/meetings/${id}`, payload);
  }

  static async delete(id: string): Promise<IMeeting> {
    return apiClient.delete(`/meetings/${id}`);
  }
}

export default MeetingsService;
