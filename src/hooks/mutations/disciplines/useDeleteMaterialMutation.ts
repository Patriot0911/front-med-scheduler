import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MATERIALS_SERVICES } from '@/lib/disciplines';
import type { IMaterial, TMaterialsSource } from '@/interfaces/disciplines/material';
import { MATERIALS_INVALIDATE_KEYS } from './disciplines-invalidate-keys';

const useDeleteMaterialMutation = (source: TMaterialsSource, onSuccess?: () => void) => {
  const { t, } = useTranslation('disciplines');

  return useDictionaryMutation<IMaterial>({
    mutationFn: (material) => MATERIALS_SERVICES[source].deleteMaterial(material.disciplineId, material.id),
    invalidateKeys: MATERIALS_INVALIDATE_KEYS,
    successMessage: t('materials.deleted'),
    onSuccess,
  });
}

export default useDeleteMaterialMutation;
