import type { IAdminMeetingsParams, IMeeting, IMeetingPayload, IMeetingsResponse } from '@/interfaces/meetings/meeting';
import { apiClient } from '../axios';

class AdminMeetingsService {
  static async getMeetings(params: IAdminMeetingsParams): Promise<IMeetingsResponse> {
    return apiClient.get('/admin/meetings', { params, paramsSerializer: { indexes: null, }, });
  }

  static async getMeeting(id: string): Promise<IMeeting> {
    return apiClient.get(`/admin/meetings/${id}`);
  }

  static async create(payload: IMeetingPayload): Promise<IMeeting> {
    return apiClient.post('/admin/meetings', payload);
  }

  /** Replaces every field and the participants */
  static async edit(id: string, payload: IMeetingPayload): Promise<IMeeting> {
    return apiClient.put(`/admin/meetings/${id}`, payload);
  }

  static async delete(id: string): Promise<IMeeting> {
    return apiClient.delete(`/admin/meetings/${id}`);
  }
}

export default AdminMeetingsService;
