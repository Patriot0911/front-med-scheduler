import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MATERIALS_SERVICES } from '@/lib/materials';
import type { IMaterial, TMaterialsSource } from '@/interfaces/materials/material';
import { MATERIALS_INVALIDATE_KEYS } from './materials-invalidate-keys';

const useDeleteMaterialMutation = (source: TMaterialsSource, onSuccess?: () => void) => {
  const { t, } = useTranslation('materials');

  return useDictionaryMutation<IMaterial>({
    mutationFn: (material) => MATERIALS_SERVICES[source].delete(material.id),
    invalidateKeys: MATERIALS_INVALIDATE_KEYS,
    successMessage: t('deleted'),
    onSuccess,
  });
}

export default useDeleteMaterialMutation;
