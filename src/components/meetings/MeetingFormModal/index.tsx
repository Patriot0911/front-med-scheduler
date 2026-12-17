'use client';

import { useState } from 'react';
import type { IMeetingFormModalProps } from '@/interfaces/meetings/components';
import Modal from '@/components/ui/Modal';
import MeetingForm from './components/MeetingForm';

const MeetingFormModal = ({ isOpen, ...formProps }: IMeetingFormModalProps) => {
  // every opening mounts a fresh form, so it starts from the meeting without reset effects
  const [session, setSession] = useState(isOpen ? 1 : 0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setSession((prev) => prev + 1);
  }

  return (
    <Modal isOpen={isOpen} onClose={formProps.onClose} size={'lg'}>
      {session > 0 && <MeetingForm key={session} {...formProps} />}
    </Modal>
  );
}

export default MeetingFormModal;
