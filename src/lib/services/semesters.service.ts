import type {
  ISemester,
  ISemesterDeleteResult,
  ISemesterPayload,
  ISemesterPeriodItem,
  ISemesterPreview,
  ISemesterPreviewPayload,
  ISemesterResponse,
  ISemesterSaveResult,
  ISemestersListParams,
} from '@/interfaces/dictionaries/semesters';
import { apiClient } from '../axios';

export enum SemestersQueryKey {
  SemestersList = 'semestersList',
  Semester = 'semester',
  Current = 'semesterCurrent',
};

class SemestersService {
  static async getSemesters(params: ISemestersListParams = { page: 1, pageSize: 20 }): Promise<ISemesterResponse> {
    return apiClient.get('/semesters', { params, });
  }

  static async getSemester(id: string): Promise<ISemester> {
    return apiClient.get(`/semesters/${id}`);
  }

  /** The semester that contains today in the schedule time zone */
  static async getCurrent(): Promise<ISemester | null> {
    return apiClient.get('/semesters/current');
  }

  /** Changes nothing: what saving the period would collide with or affect */
  static async preview(payload: ISemesterPreviewPayload): Promise<ISemesterPreview> {
    return apiClient.post('/semesters/preview', payload);
  }

  static async createSemester(payload: ISemesterPayload): Promise<ISemesterSaveResult> {
    return apiClient.post('/semesters', payload);
  }

  /** Lessons of the semester that end up outside the new period stay linked */
  static async editSemester(id: string, payload: ISemesterPayload): Promise<ISemesterSaveResult> {
    return apiClient.put(`/semesters/${id}`, payload);
  }

  /** All periods at once, so neighbours can move a shared boundary */
  static async updatePeriods(items: ISemesterPeriodItem[]): Promise<ISemester[]> {
    return apiClient.put('/semesters/periods', { items, });
  }

  /** Its lessons stay in the schedule without a semester */
  static async deleteSemester(id: string): Promise<ISemesterDeleteResult> {
    return apiClient.delete(`/semesters/${id}`);
  }
}

export default SemestersService;
