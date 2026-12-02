import type { ICreateLessonExportPayload } from '@/interfaces/lessons/export';
import { apiClient } from '../axios';

class LessonsExportService {
  static async exportFile(payload: ICreateLessonExportPayload): Promise<Blob> {
    return apiClient.post('/lessons/exports', payload, { responseType: 'blob', });
  }
}

export default LessonsExportService;
