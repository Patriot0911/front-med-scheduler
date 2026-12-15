'use client';

import { useTranslation } from 'react-i18next';
import type { IStudyingProfileSideProps } from '@/interfaces/overview/profile';
import ProfileHeader from '../ProfileHeader';
import ProfileCompletedStats from '../ProfileCompletedStats';

const StudyingProfileSide = ({ fullName, stats, }: IStudyingProfileSideProps) => {
  const { t, } = useTranslation('overview');
  const { groupName, studyYear, completed, } = stats;

  return (
    <>
      <ProfileHeader
        fullName={fullName}
        role={'studying'}
        subtitle={studyYear ? t('profile.groupWithYear', { group: groupName, studyYear, }) : groupName}
        badges={stats.isGroupMonitor ? [t('profile.groupMonitor')] : []}
      />
      <ProfileCompletedStats
        title={t('profile.completed.studying')}
        periods={[
          { period: 'month', lessons: completed.month.lessons, },
          { period: 'year', lessons: completed.year.lessons, },
        ]}
      />
    </>
  );
};

export default StudyingProfileSide;
