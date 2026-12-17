import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MATERIALS_SERVICES } from '@/lib/materials';
import type { IMaterialLinkTarget, TMaterialsSource } from '@/interfaces/materials/material';
import { MATERIALS_INVALIDATE_KEYS } from './materials-invalidate-keys';

export interface ILinkMaterialVariables {
  materialId: string;
  target: IMaterialLinkTarget;
};

const useLinkMaterialMutation = (source: TMaterialsSource, onSuccess?: () => void) => {
  const { t, } = useTranslation('materials');

  return useDictionaryMutation<ILinkMaterialVariables>({
    mutationFn: ({ materialId, target, }) => MATERIALS_SERVICES[source].link(materialId, target),
    invalidateKeys: MATERIALS_INVALIDATE_KEYS,
    successMessage: t('linked'),
    onSuccess,
  });
}

export default useLinkMaterialMutation;
