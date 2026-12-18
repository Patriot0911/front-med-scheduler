import MaterialsService from '@/lib/services/materials.service';
import AdminMaterialsService from '@/lib/services/admin-materials.service';
import type { IMaterial, IMaterialLinkTarget, IMaterialsFilters, TMaterialsFilterKey, TMaterialsSource } from '@/interfaces/materials/material';

type TMaterialsMutations = Pick<typeof MaterialsService, 'create' | 'edit' | 'delete' | 'link' | 'unlink'>;

export const MATERIALS_SERVICES: Record<TMaterialsSource, TMaterialsMutations> = {
  teacher: MaterialsService,
  admin: AdminMaterialsService,
};

export const MATERIALS_PAGE_SIZE = 10;

export const EMPTY_MATERIALS_FILTERS: IMaterialsFilters = {
  authorIds: [],
  departmentIds: [],
  disciplineIds: [],
  withoutAuthor: false,
  unlinked: false,
};

export const MATERIALS_FILTER_KEYS: Record<TMaterialsSource, readonly TMaterialsFilterKey[]> = {
  teacher: ['disciplineIds', 'unlinked'],
  admin: ['authorIds', 'departmentIds', 'disciplineIds', 'withoutAuthor', 'unlinked'],
};

const isActiveFilter = (value: string[] | boolean) => (Array.isArray(value) ? value.length > 0 : value);

export const countMaterialsFilters = (filters: IMaterialsFilters, keys: readonly TMaterialsFilterKey[]) =>
  keys.filter((key) => isActiveFilter(filters[key])).length;

// selection order does not matter
export const isSameMaterialsFilters = (a: IMaterialsFilters, b: IMaterialsFilters, keys: readonly TMaterialsFilterKey[]) =>
  keys.every((key) => {
    const left = a[key];
    const right = b[key];
    if (Array.isArray(left) && Array.isArray(right)) {
      return left.length === right.length && left.every((value) => right.includes(value));
    }
    return left === right;
  });

/** Query params of the materials endpoints: empty filters are left out */
export const toMaterialsFilterParams = (filters: IMaterialsFilters, keys: readonly TMaterialsFilterKey[]) =>
  Object.fromEntries(keys.filter((key) => isActiveFilter(filters[key])).map((key) => [key, filters[key]])) as Partial<IMaterialsFilters>;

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
