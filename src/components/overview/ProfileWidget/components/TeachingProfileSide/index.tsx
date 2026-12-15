'use client';

import { useTranslation } from 'react-i18next';
import type { ITeachingProfileSideProps } from '@/interfaces/overview/profile';
import ProfileHeader from '../ProfileHeader';
import ProfileCompletedStats from '../ProfileCompletedStats';

const TeachingProfileSide = ({ fullName, stats, }: ITeachingProfileSideProps) => {
  const { t, } = useTranslation('overview');
  const { month, year, } = stats.completed;

  return (
    <>
      <ProfileHeader
        fullName={fullName}
        role={'teaching'}
        subtitle={stats.departmentName ?? t('profile.noDepartment')}
        badges={stats.isHeadOfDepartment ? [t('profile.headOfDepartment')] : []}
      />
      <ProfileCompletedStats
        title={t('profile.completed.teaching')}
        periods={[
          { period: 'month', lessons: month.lessons, minutes: month.minutes, },
          { period: 'year', lessons: year.lessons, minutes: year.minutes, },
        ]}
      />
    </>
  );
};

export default TeachingProfileSide;
