'use client';

import { useTranslation } from 'react-i18next';
import type { ILessonTypeListItem } from '@/interfaces/dictionaries/lesson-types';
import type { IDictionaryDeleteDetailsProps } from '@/interfaces/dictionaries/tables';

import styles from './styles.module.scss';

const LessonTypeDeleteDetails = ({ item, }: IDictionaryDeleteDetailsProps<ILessonTypeListItem>) => {
  const { t, } = useTranslation('dictionaries');

  if (item.lessonsCount === 0) return null;

  return <p className={styles.warning}>{t('lessonTypes.deleteInUse', { count: item.lessonsCount, })}</p>;
};

export default LessonTypeDeleteDetails;
