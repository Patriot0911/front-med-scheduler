import type {
  IDiscipline,
  IDisciplineDictionaryItem,
  IDisciplinePayload,
  IDisciplineRenamePayload,
  IDisciplinesParams,
  IDisciplinesResponse,
  IDisciplineTeachersPayload,
} from '@/interfaces/disciplines/discipline';
import { apiClient } from '../axios';

export enum DisciplinesQueryKey {
  List = 'disciplinesList',
  AdminList = 'adminDisciplinesList',
  Usable = 'disciplinesUsable',
};

/** Disciplines of the teachers' domain: the head of a department manages its disciplines */
class DisciplinesService {
  static async getDisciplines(params: IDisciplinesParams): Promise<IDisciplinesResponse> {
    return apiClient.get('/disciplines', { params, });
  }

  /** Disciplines I may set on a lesson: the ones I teach plus all of the department I head */
  static async getUsable(): Promise<IDisciplineDictionaryItem[]> {
    return apiClient.get('/disciplines/usable');
  }

  static async getDiscipline(id: string): Promise<IDiscipline> {
    return apiClient.get(`/disciplines/${id}`);
  }

  static async create(payload: IDisciplinePayload): Promise<IDiscipline> {
    return apiClient.post('/disciplines', payload);
  }

  static async rename(id: string, payload: IDisciplineRenamePayload): Promise<IDiscipline> {
    return apiClient.put(`/disciplines/${id}`, payload);
  }

  /** Replaces the whole list of teachers */
  static async setTeachers(id: string, payload: IDisciplineTeachersPayload): Promise<IDiscipline> {
    return apiClient.put(`/disciplines/${id}/teachers`, payload);
  }

  static async delete(id: string): Promise<IDiscipline> {
    return apiClient.delete(`/disciplines/${id}`);
  }
}

export default DisciplinesService;
