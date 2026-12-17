import MaterialsService from '@/lib/services/materials.service';
import AdminMaterialsService from '@/lib/services/admin-materials.service';
import type { IMaterial, IMaterialLinkTarget, TMaterialsSource } from '@/interfaces/materials/material';

type TMaterialsMutations = Pick<typeof MaterialsService, 'create' | 'edit' | 'delete' | 'link' | 'unlink'>;

export const MATERIALS_SERVICES: Record<TMaterialsSource, TMaterialsMutations> = {
  teacher: MaterialsService,
  admin: AdminMaterialsService,
};

export const MATERIALS_PAGE_SIZE = 10;

export const isLinkedTo = (material: IMaterial, { type, targetId, }: IMaterialLinkTarget) => {
  if (type === 'discipline') return material.links.disciplines.some(({ id, }) => id === targetId);
  if (type === 'lesson') return material.links.lessons.some(({ id, }) => id === targetId);
  return material.links.meetings.some(({ id, }) => id === targetId);
};

export const canUnlinkFrom = (material: IMaterial, { type, targetId, }: IMaterialLinkTarget) => {
  const links = type === 'discipline' ? material.links.disciplines : type === 'lesson' ? material.links.lessons : material.links.meetings;
  return links.some(({ id, canUnlink, }) => id === targetId && canUnlink);
};

export const countLinks = ({ links, }: IMaterial) => links.disciplines.length + links.lessons.length + links.meetings.length;
