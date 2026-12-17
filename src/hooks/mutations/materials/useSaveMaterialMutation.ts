import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MATERIALS_SERVICES } from '@/lib/materials';
import type { IMaterial, IMaterialLinkTarget, IMaterialPayload, TMaterialsSource } from '@/interfaces/materials/material';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { MATERIALS_INVALIDATE_KEYS } from './materials-invalidate-keys';

/** Creates a material (optionally linking it at once) or, with `material`, replaces its fields */
const useSaveMaterialMutation = (
  source: TMaterialsSource,
  material: IMaterial | null,
  link?: IMaterialLinkTarget,
  onSuccess?: () => void,
  form?: IServerErrorsTarget,
) => {
  const { t, } = useTranslation('materials');

  return useDictionaryMutation<IMaterialPayload>({
    mutationFn: (payload) => (material
      ? MATERIALS_SERVICES[source].edit(material.id, payload)
      : MATERIALS_SERVICES[source].create({ ...payload, ...(link ? { link, } : {}), })),
    invalidateKeys: MATERIALS_INVALIDATE_KEYS,
    successMessage: material ? t('updated') : t(link ? 'createdAndLinked' : 'created'),
    onSuccess,
    form,
  });
}

export default useSaveMaterialMutation;
