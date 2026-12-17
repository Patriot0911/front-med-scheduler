'use client';

import { useTranslation } from 'react-i18next';
import type { IDisciplineItemProps } from '@/interfaces/disciplines/components';

import styles from './styles.module.scss';

const DisciplineLessonsWarning = ({ item, }: IDisciplineItemProps) => {
  const { t, } = useTranslation('disciplines');

  if (item.lessonsCount === 0) return null;

  return <p className={styles.warning}>{t('deleteLessonsWarning', { count: item.lessonsCount, })}</p>;
};

export default DisciplineLessonsWarning;
