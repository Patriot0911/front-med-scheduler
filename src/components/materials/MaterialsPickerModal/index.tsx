'use client';

import { useTranslation } from 'react-i18next';
import type { IMaterialsPickerModalProps } from '@/interfaces/materials/components';
import useLinkMaterialMutation from '@/hooks/mutations/materials/useLinkMaterialMutation';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import MaterialsPicker from '../MaterialsPicker';

const MaterialsPickerModal = ({ isOpen, onClose, target, }: IMaterialsPickerModalProps) => {
  const { t, } = useTranslation(['materials', 'common']);
  const mutation = useLinkMaterialMutation('teacher');

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={'lg'}>
      <Modal.Header title={t('picker.title')} description={t('picker.description')} />
      <Modal.Content>
        <MaterialsPicker
          source={'teacher'}
          notLinkedTo={target}
          renderAction={(item) => (
            <Button
              size={'sm'}
              variant={'secondary'}
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ materialId: item.id, target, })}
            >
              {t('picker.link')}
            </Button>
          )}
        />
      </Modal.Content>
      <Modal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose}>
          {t('common:actions.close')}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default MaterialsPickerModal;
