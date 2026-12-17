'use client';

import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import type { IMeetingModalsProps, TMeetingModal } from '@/interfaces/meetings/components';
import type { IMeeting } from '@/interfaces/meetings/meeting';
import useMeetingQuery from '@/hooks/queries/meetings/useMeetingQuery';
import useDeleteMeetingMutation from '@/hooks/mutations/meetings/useDeleteMeetingMutation';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import ConfirmModal from '@/components/modals/ConfirmModal';
import MeetingDetailsModal from '../MeetingDetailsModal';
import MeetingFormModal from '../MeetingFormModal';

import styles from './styles.module.scss';

/** Details, the create / edit form and the delete confirmation of one meeting; the parent keeps which one is open */
const MeetingModals = ({ source, state, onChange, }: IMeetingModalsProps) => {
  const { t, } = useTranslation('meetings');
  const close = () => onChange({ ...state, modal: null, });
  const open = (modal: TMeetingModal) => (meeting: IMeeting) => onChange({ modal, meeting, });
  const deleteMutation = useDeleteMeetingMutation(source, close);
  const { data: freshMeeting, } = useMeetingQuery(source, state.meeting?.id, state.modal === 'details' || state.modal === 'form');
  const meeting = (freshMeeting?.id === state.meeting?.id ? freshMeeting : null) ?? state.meeting;

  const { reset: resetDelete, } = deleteMutation;
  useEffect(() => {
    if (state.modal === 'delete') resetDelete();
  }, [state.modal, resetDelete]);

  return (
    <>
      <MeetingDetailsModal
        isOpen={state.modal === 'details'}
        source={source}
        meeting={meeting}
        onClose={close}
        onEdit={open('form')}
        onDelete={open('delete')}
      />
      <MeetingFormModal
        isOpen={state.modal === 'form'}
        source={source}
        meeting={meeting}
        onClose={close}
      />
      <ConfirmModal
        isOpen={state.modal === 'delete'}
        onClose={close}
        onConfirm={() => meeting && deleteMutation.mutate(meeting)}
        requestState={mutationToLoadingState(deleteMutation)}
        description={meeting ? t('confirmDelete', { title: meeting.title, }) : undefined}
      >
        {!!meeting?.materials.length && (
          <p className={styles.warning}>{t('confirmDeleteMaterials', { count: meeting.materials.length, })}</p>
        )}
      </ConfirmModal>
    </>
  );
}

export default MeetingModals;
