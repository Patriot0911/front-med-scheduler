import type {
  IAdminMaterialsParams,
  IMaterial,
  IMaterialCreatePayload,
  IMaterialLinkTarget,
  IMaterialPayload,
  IMaterialsResponse,
} from '@/interfaces/materials/material';
import { apiClient } from '../axios';

class AdminMaterialsService {
  static async getMaterials(params: IAdminMaterialsParams): Promise<IMaterialsResponse> {
    return apiClient.get('/admin/materials', { params, paramsSerializer: { indexes: null, }, });
  }

  static async getMaterial(id: string): Promise<IMaterial> {
    return apiClient.get(`/admin/materials/${id}`);
  }

  static async create(payload: IMaterialCreatePayload): Promise<IMaterial> {
    return apiClient.post('/admin/materials', payload);
  }

  /** Replaces every field */
  static async edit(id: string, payload: IMaterialPayload): Promise<IMaterial> {
    return apiClient.put(`/admin/materials/${id}`, payload);
  }

  static async delete(id: string): Promise<IMaterial> {
    return apiClient.delete(`/admin/materials/${id}`);
  }

  static async link(id: string, target: IMaterialLinkTarget): Promise<IMaterial> {
    return apiClient.post(`/admin/materials/${id}/links`, target);
  }

  static async unlink(id: string, target: IMaterialLinkTarget): Promise<IMaterial> {
    return apiClient.delete(`/admin/materials/${id}/links/${target.type}/${target.targetId}`);
  }
}

export default AdminMaterialsService;
