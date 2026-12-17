import type { ILessonType, ILessonTypePayload, ILessonTypesResponse } from '@/interfaces/dictionaries/lesson-types';
import type { IFilterParams } from '@/interfaces/shared/services';
import { apiClient } from '../axios';

export enum LessonTypesQueryKey {
  LessonTypesList = 'lessonTypesList',
};

class LessonTypesService {
  static async getLessonTypes(params: IFilterParams = { page: 1, pageSize: 10 }): Promise<ILessonTypesResponse> {
    return apiClient.get('/lesson-types', { params, });
  }

  static async getLessonType(id: string): Promise<ILessonType> {
    return apiClient.get(`/lesson-types/${id}`);
  }

  static async createLessonType(payload: ILessonTypePayload): Promise<ILessonType> {
    return apiClient.post('/lesson-types', payload);
  }

  static async editLessonType(id: string, payload: ILessonTypePayload): Promise<boolean> {
    return apiClient.put(`/lesson-types/${id}`, payload);
  }

  static async deleteLessonType(id: string): Promise<ILessonType> {
    return apiClient.delete(`/lesson-types/${id}`);
  }
}

export default LessonTypesService;
