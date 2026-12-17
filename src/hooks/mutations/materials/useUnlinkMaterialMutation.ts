import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MATERIALS_SERVICES } from '@/lib/materials';
import type { TMaterialsSource } from '@/interfaces/materials/material';
import { MATERIALS_INVALIDATE_KEYS } from './materials-invalidate-keys';
import type { ILinkMaterialVariables } from './useLinkMaterialMutation';

const useUnlinkMaterialMutation = (source: TMaterialsSource, onSuccess?: () => void) => {
  const { t, } = useTranslation('materials');

  return useDictionaryMutation<ILinkMaterialVariables>({
    mutationFn: ({ materialId, target, }) => MATERIALS_SERVICES[source].unlink(materialId, target),
    invalidateKeys: MATERIALS_INVALIDATE_KEYS,
    successMessage: t('unlinked'),
    onSuccess,
  });
}

export default useUnlinkMaterialMutation;
