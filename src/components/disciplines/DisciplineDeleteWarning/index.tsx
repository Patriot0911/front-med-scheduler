'use client';

import { useTranslation } from 'react-i18next';
import type { IDisciplineItemProps } from '@/interfaces/disciplines/components';

import styles from './styles.module.scss';

const DisciplineDeleteWarning = ({ item, }: IDisciplineItemProps) => {
  const { t, } = useTranslation('disciplines');

  if (item.lessonsCount === 0 && item.materialsCount === 0) return null;

  return (
    <div className={styles.warning}>
      {item.lessonsCount > 0 && <p>{t('deleteLessonsWarning', { count: item.lessonsCount, })}</p>}
      {item.materialsCount > 0 && <p>{t('deleteMaterialsWarning', { count: item.materialsCount, })}</p>}
    </div>
  );
};

export default DisciplineDeleteWarning;
