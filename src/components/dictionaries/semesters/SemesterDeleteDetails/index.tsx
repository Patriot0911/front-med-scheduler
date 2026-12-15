'use client';

import { useTranslation } from 'react-i18next';
import type { ISemesterDeleteDetailsProps } from '@/interfaces/dictionaries/semester-modals';
import useSemesterLessonsQuery from '@/hooks/queries/semesters/useSemesterLessonsQuery';
import { getErrorMessage } from '@/lib/errors';
import Loading from '@/components/ui/Loading';
import SemesterLessonsList from '../SemesterLessonsList';

import styles from './styles.module.scss';

const SemesterDeleteDetails = ({ item, }: ISemesterDeleteDetailsProps) => {
  const { t, } = useTranslation('dictionaries');
  const hasLessons = item.lessonsCount > 0;
  const { data, isLoading, error, } = useSemesterLessonsQuery(item.id, hasLessons);

  if (!hasLessons) {
    return <p className={styles.text}>{t('semesters.deleteNoLessons')}</p>;
  }
  if (isLoading) {
    return <Loading />;
  }
  if (error || !data) {
    return <p className={styles.error}>{getErrorMessage(error)}</p>;
  }
  if (data.meta.count === 0) {
    return <p className={styles.text}>{t('semesters.deleteNoLessons')}</p>;
  }

  return (
    <div className={styles.details}>
      <p className={styles.text}>{t('semesters.deleteLessons', { count: data.meta.count, })}</p>
      <SemesterLessonsList items={data.items} total={data.meta.count} />
    </div>
  );
};

export default SemesterDeleteDetails;
