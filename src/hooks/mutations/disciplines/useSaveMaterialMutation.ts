import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MATERIALS_SERVICES } from '@/lib/disciplines';
import type { IMaterial, IMaterialPayload, TMaterialsSource } from '@/interfaces/disciplines/material';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { MATERIALS_INVALIDATE_KEYS } from './disciplines-invalidate-keys';

/** Adds a material to the discipline or, with `material`, replaces its fields */
const useSaveMaterialMutation = (
  source: TMaterialsSource,
  disciplineId: string,
  material: IMaterial | null,
  onSuccess?: () => void,
  form?: IServerErrorsTarget,
) => {
  const { t, } = useTranslation('disciplines');

  return useDictionaryMutation<IMaterialPayload>({
    mutationFn: (payload) => (material
      ? MATERIALS_SERVICES[source].editMaterial(disciplineId, material.id, payload)
      : MATERIALS_SERVICES[source].createMaterial(disciplineId, payload)),
    invalidateKeys: MATERIALS_INVALIDATE_KEYS,
    successMessage: material ? t('materials.updated') : t('materials.created'),
    onSuccess,
    form,
  });
}

export default useSaveMaterialMutation;
