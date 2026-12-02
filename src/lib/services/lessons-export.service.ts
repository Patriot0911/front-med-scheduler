import {
  LessonExportScope,
  type ICreateLessonExportPayload,
  type TLessonsExportView,
} from '@/interfaces/lessons/export';
import { apiClient } from '../axios';

class LessonsExportService {
  static async exportFile(view: TLessonsExportView, payload: ICreateLessonExportPayload): Promise<Blob> {
    if (view === 'admin') {
      return apiClient.post('/admin/lessons/exports', payload, { responseType: 'blob', });
    }
    return apiClient.post(
      '/lessons/exports',
      { ...payload, scope: LessonExportScope.Department, },
      { responseType: 'blob', },
    );
  }
}

export default LessonsExportService;
