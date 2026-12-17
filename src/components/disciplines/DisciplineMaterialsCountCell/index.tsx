'use client';

import Link from 'next/link';
import { ACCESS } from '@/configs/access.config';
import type { IDisciplineItemProps } from '@/interfaces/disciplines/components';
import usePermissions from '@/hooks/queries/auth/usePermissions';

import styles from './styles.module.scss';

/** The number of materials of a discipline; for readers of materials it opens the admin list filtered by the discipline */
const DisciplineMaterialsCountCell = ({ item, }: IDisciplineItemProps) => {
  const { hasAny, } = usePermissions();

  if (!item.materialsCount || !hasAny(ACCESS.materials.read)) return <>{item.materialsCount}</>;

  return (
    <Link
      className={styles.link}
      href={`/dashboard/admin/materials?disciplineIds=${encodeURIComponent(item.id)}`}
      onClick={(event) => event.stopPropagation()}
    >
      {item.materialsCount}
    </Link>
  );
};

export default DisciplineMaterialsCountCell;
