'use client';

import { useTranslation } from 'react-i18next';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import Loading from '@/components/ui/Loading';
import TeacherLessonsPanel from '../TeacherLessonsPanel';

import styles from './styles.module.scss';

const TeachingLessonsSection = () => {
  const { t, } = useTranslation('lessons');
  const { data: user, } = useMeQuery();

  if (!user) {
    return <Loading />;
  }

  if (!user.teacher) {
    return (
      <p className={styles.empty}>
        {t('sections.teaching.noProfile')}
      </p>
    );
  }

  return <TeacherLessonsPanel view={'teaching'} />;
}

export default TeachingLessonsSection;
