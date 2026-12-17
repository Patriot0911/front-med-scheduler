'use client';

import { useTranslation } from 'react-i18next';
import type { IDisciplineMaterialsModalProps } from '@/interfaces/disciplines/components';
import { formatDisciplineLabel } from '@/lib/disciplines';
import SideModal from '@/components/ui/SideModal';
import Button from '@/components/ui/Button';
import RelatedMaterials from '@/components/materials/RelatedMaterials';

import styles from './styles.module.scss';

const DisciplineMaterialsModal = ({ isOpen, onClose, item, }: IDisciplineMaterialsModalProps) => {
  const { t, } = useTranslation(['disciplines', 'common']);

  return (
    <SideModal isOpen={isOpen} onClose={onClose} size={'lg'}>
      <SideModal.Header title={t('materialsModalTitle')} description={t('materialsModalDescription')} />
      <SideModal.Content>
        {item && (
          <>
            <p className={styles.discipline}>{formatDisciplineLabel(item.name, item.departmentName)}</p>
            <RelatedMaterials key={item.id} target={{ type: 'discipline', targetId: item.id, }} canEdit />
          </>
        )}
      </SideModal.Content>
      <SideModal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose}>
          {t('common:actions.close')}
        </Button>
      </SideModal.Footer>
    </SideModal>
  );
};

export default DisciplineMaterialsModal;
