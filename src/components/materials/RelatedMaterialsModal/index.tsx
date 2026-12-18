'use client';

import { useTranslation } from 'react-i18next';
import type { IRelatedMaterialsModalProps } from '@/interfaces/materials/components';
import SideModal from '@/components/ui/SideModal';
import Button from '@/components/ui/Button';
import RelatedMaterials from '../RelatedMaterials';

import styles from './styles.module.scss';

const RelatedMaterialsModal = ({ isOpen, onClose, target, subject, }: IRelatedMaterialsModalProps) => {
  const { t, } = useTranslation(['materials', 'common']);

  return (
    <SideModal isOpen={isOpen} onClose={onClose} size={'lg'}>
      <SideModal.Header title={t('related.manageTitle')} description={t('related.manageDescription')} />
      <SideModal.Content>
        <p className={styles.subject}>{subject}</p>
        <RelatedMaterials target={target} canEdit />
      </SideModal.Content>
      <SideModal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose}>
          {t('common:actions.close')}
        </Button>
      </SideModal.Footer>
    </SideModal>
  );
};

export default RelatedMaterialsModal;
