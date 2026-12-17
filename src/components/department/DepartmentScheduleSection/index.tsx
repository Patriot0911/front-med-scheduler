'use client';

import { useTranslation } from 'react-i18next';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import Loading from '@/components/ui/Loading';
import TeacherLessonsPanel from '@/components/lessons/TeacherLessonsPanel';

import styles from './styles.module.scss';

const DepartmentScheduleSection = () => {
  const { t, } = useTranslation('lessons');
  const { data: user, } = useMeQuery();

  if (!user) {
    return <Loading />;
  }

  if (!user.teacher?.headOfDepartmentId) {
    return (
      <p className={styles.empty}>
        {t('sections.department.noAccess')}
      </p>
    );
  }

  return <TeacherLessonsPanel view={'department'} />;
}

export default DepartmentScheduleSection;
