'use client';

import { useTranslation } from 'react-i18next';
import type { IDisciplineMaterialsModalProps } from '@/interfaces/disciplines/components';
import { formatDisciplineLabel } from '@/lib/disciplines';
import SideModal from '@/components/ui/SideModal';
import Button from '@/components/ui/Button';
import DisciplineMaterials from '../DisciplineMaterials';

import styles from './styles.module.scss';

const DisciplineMaterialsModal = ({ isOpen, onClose, item, source, canAdd, }: IDisciplineMaterialsModalProps) => {
  const { t, } = useTranslation(['disciplines', 'common']);

  return (
    <SideModal isOpen={isOpen} onClose={onClose} size={'lg'}>
      <SideModal.Header title={t('materials.title')} description={t('materials.modalDescription')} />
      <SideModal.Content>
        {item && (
          <>
            <p className={styles.discipline}>{formatDisciplineLabel(item.name, item.departmentName)}</p>
            <DisciplineMaterials source={source} disciplineId={item.id} canAdd={canAdd} />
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
