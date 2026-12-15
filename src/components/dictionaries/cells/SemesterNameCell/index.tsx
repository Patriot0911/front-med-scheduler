'use client';

import { useTranslation } from 'react-i18next';
import type { ISemesterNameCellProps } from '@/interfaces/dictionaries/semester-modals';
import useCurrentSemesterQuery from '@/hooks/queries/semesters/useCurrentSemesterQuery';

import styles from './styles.module.scss';

const SemesterNameCell = ({ semester, }: ISemesterNameCellProps) => {
  const { t, } = useTranslation('dictionaries');
  const { data: current, } = useCurrentSemesterQuery();

  return (
    <span className={styles.cell}>
      {semester.name}
      {current?.id === semester.id && <span className={styles.badge}>{t('semesters.current')}</span>}
    </span>
  );
};

export default SemesterNameCell;
