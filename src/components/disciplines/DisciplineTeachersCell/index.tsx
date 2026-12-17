'use client';

import { useTranslation } from 'react-i18next';
import type { IDisciplineItemProps } from '@/interfaces/disciplines/components';
import ChipsCell from '@/components/dictionaries/cells/ChipsCell';

const DisciplineTeachersCell = ({ item, }: IDisciplineItemProps) => {
  const { t, } = useTranslation('disciplines');

  return (
    <ChipsCell
      limit={3}
      items={item.teachers.map(({ name, departmentName, }) => (departmentName
        ? t('teacherWithDepartment', { name, department: departmentName, })
        : name))}
      emptyText={t('noTeachers')}
    />
  );
};

export default DisciplineTeachersCell;
