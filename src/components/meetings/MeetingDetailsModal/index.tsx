'use client';

import { useTranslation } from 'react-i18next';
import { LuPencil, LuTrash2 } from 'react-icons/lu';
import type { IMeetingDetailsModalProps } from '@/interfaces/meetings/components';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import MeetingDetails from '../MeetingDetails';

import styles from './styles.module.scss';

const MeetingDetailsModal = ({ source, meeting, onEdit, onDelete, ...props }: IMeetingDetailsModalProps) => {
  const { t, } = useTranslation(['meetings', 'common']);
  const canEdit = !!meeting?.canEdit;

  return (
    <Modal {...props} size={'md'}>
      {meeting && (
        <>
          <Modal.Header
            title={meeting.title}
            description={t('kind')}
            actions={canEdit && onDelete && (
              <button type={'button'} className={styles['delete-button']} onClick={() => onDelete(meeting)}>
                <LuTrash2 />
                <span>{t('delete')}</span>
              </button>
            )}
          />
          <Modal.Content>
            <MeetingDetails source={source} meeting={meeting} />
          </Modal.Content>
          <Modal.Footer>
            <Button className={'flex-1'} variant={'secondary'} onClick={props.onClose}>
              {t('common:actions.close')}
            </Button>
            {canEdit && onEdit && (
              <Button className={'flex-1'} variant={'primary'} leftIcon={<LuPencil />} onClick={() => onEdit(meeting)}>
                {t('edit')}
              </Button>
            )}
          </Modal.Footer>
        </>
      )}
    </Modal>
  );
};

export default MeetingDetailsModal;
