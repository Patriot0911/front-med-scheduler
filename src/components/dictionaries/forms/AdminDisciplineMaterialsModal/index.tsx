'use client';

import type { IDiscipline } from '@/interfaces/disciplines/discipline';
import type { IDictionaryFormModalProps } from '@/interfaces/dictionaries/tables';
import { ACCESS } from '@/configs/access.config';
import usePermissions from '@/hooks/queries/auth/usePermissions';
import DisciplineMaterialsModal from '@/components/disciplines/DisciplineMaterialsModal';

const AdminDisciplineMaterialsModal = (props: IDictionaryFormModalProps<IDiscipline>) => {
  const { hasAny, } = usePermissions();

  return <DisciplineMaterialsModal {...props} source={'admin'} canAdd={hasAny(ACCESS.disciplines.manage)} />;
};

export default AdminDisciplineMaterialsModal;
