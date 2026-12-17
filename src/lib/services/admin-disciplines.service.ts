import type {
  IDiscipline,
  IAdminDisciplinePayload,
  IAdminDisciplinesParams,
  IDisciplineRenamePayload,
  IDisciplinesResponse,
  IDisciplineTeachersPayload,
} from '@/interfaces/disciplines/discipline';
import { apiClient } from '../axios';

class AdminDisciplinesService {
  static async getDisciplines(params: IAdminDisciplinesParams): Promise<IDisciplinesResponse> {
    return apiClient.get('/admin/disciplines', { params, paramsSerializer: { indexes: null, }, });
  }

  static async getDiscipline(id: string): Promise<IDiscipline> {
    return apiClient.get(`/admin/disciplines/${id}`);
  }

  static async create(payload: IAdminDisciplinePayload): Promise<IDiscipline> {
    return apiClient.post('/admin/disciplines', payload);
  }

  static async rename(id: string, payload: IDisciplineRenamePayload): Promise<IDiscipline> {
    return apiClient.put(`/admin/disciplines/${id}`, payload);
  }

  /** Replaces the whole list of teachers */
  static async setTeachers(id: string, payload: IDisciplineTeachersPayload): Promise<IDiscipline> {
    return apiClient.put(`/admin/disciplines/${id}/teachers`, payload);
  }

  static async delete(id: string): Promise<IDiscipline> {
    return apiClient.delete(`/admin/disciplines/${id}`);
  }
}

export default AdminDisciplinesService;
