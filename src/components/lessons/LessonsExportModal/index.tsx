'use client';

import type { ILessonsExportModalProps } from '@/interfaces/lessons/export';
import SideModal from '@/components/ui/SideModal';
import LessonsExportForm from './components/LessonsExportForm';

const LessonsExportModal = ({ isOpen, onClose, ...formProps }: ILessonsExportModalProps) => (
  <SideModal isOpen={isOpen} onClose={onClose} size={'md'}>
    <LessonsExportForm onClose={onClose} {...formProps} />
  </SideModal>
);

export default LessonsExportModal;
