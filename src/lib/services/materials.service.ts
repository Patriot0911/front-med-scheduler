import type {
  IMaterial,
  IMaterialCreatePayload,
  IMaterialLinkTarget,
  IMaterialPayload,
  IMaterialsParams,
  IMaterialsResponse,
  TMaterialLinkType,
} from '@/interfaces/materials/material';
import { apiClient } from '../axios';

export enum MaterialsQueryKey {
  List = 'materialsList',
  AdminList = 'adminMaterialsList',
  Target = 'materialsOfTarget',
};

const TARGET_PATHS: Record<TMaterialLinkType, string> = {
  discipline: 'disciplines',
  lesson: 'lessons',
  meeting: 'meetings',
};

/** The teachers' library: materials visible to me, edited by their author */
class MaterialsService {
  static async getMaterials(params: IMaterialsParams): Promise<IMaterialsResponse> {
    return apiClient.get('/materials', { params, paramsSerializer: { indexes: null, }, });
  }

  static async getMaterial(id: string): Promise<IMaterial> {
    return apiClient.get(`/materials/${id}`);
  }

  static async create(payload: IMaterialCreatePayload): Promise<IMaterial> {
    return apiClient.post('/materials', payload);
  }

  /** Replaces every field */
  static async edit(id: string, payload: IMaterialPayload): Promise<IMaterial> {
    return apiClient.put(`/materials/${id}`, payload);
  }

  static async delete(id: string): Promise<IMaterial> {
    return apiClient.delete(`/materials/${id}`);
  }

  static async link(id: string, target: IMaterialLinkTarget): Promise<IMaterial> {
    return apiClient.post(`/materials/${id}/links`, target);
  }

  static async unlink(id: string, target: IMaterialLinkTarget): Promise<IMaterial> {
    return apiClient.delete(`/materials/${id}/links/${target.type}/${target.targetId}`);
  }

  /** Materials linked to a discipline, lesson or meeting; no pagination */
  static async getByTarget(target: IMaterialLinkTarget): Promise<IMaterial[]> {
    return apiClient.get(`/${TARGET_PATHS[target.type]}/${target.targetId}/materials`);
  }
}

export default MaterialsService;
