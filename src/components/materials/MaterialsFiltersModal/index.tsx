'use client';

import type { IMaterialsFiltersModalProps } from '@/interfaces/materials/components';
import SideModal from '@/components/ui/SideModal';
import MaterialsFiltersForm from './components/MaterialsFiltersForm';

const MaterialsFiltersModal = ({ isOpen, onClose, ...formProps }: IMaterialsFiltersModalProps) => {
  return (
    <SideModal isOpen={isOpen} onClose={onClose} size={'sm'}>
      <MaterialsFiltersForm onClose={onClose} {...formProps} />
    </SideModal>
  );
};

export default MaterialsFiltersModal;
