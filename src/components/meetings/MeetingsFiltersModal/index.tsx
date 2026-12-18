'use client';

import type { IMeetingsFiltersModalProps } from '@/interfaces/meetings/components';
import SideModal from '@/components/ui/SideModal';
import MeetingsFiltersForm from './components/MeetingsFiltersForm';

const MeetingsFiltersModal = ({ isOpen, onClose, ...formProps }: IMeetingsFiltersModalProps) => {
  return (
    <SideModal isOpen={isOpen} onClose={onClose} size={'sm'}>
      <MeetingsFiltersForm onClose={onClose} {...formProps} />
    </SideModal>
  );
};

export default MeetingsFiltersModal;
