'use client';

import type { IDiscipline } from '@/interfaces/disciplines/discipline';
import type { IDictionaryFormModalProps } from '@/interfaces/dictionaries/tables';
import DisciplineFormModal from '@/components/disciplines/DisciplineFormModal';

const AdminDisciplineFormModal = (props: IDictionaryFormModalProps<IDiscipline>) => (
  <DisciplineFormModal {...props} source={'admin'} />
);

export default AdminDisciplineFormModal;
