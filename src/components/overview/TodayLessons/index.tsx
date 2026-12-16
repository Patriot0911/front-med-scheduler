'use client';

import { useTranslation } from 'react-i18next';
import { LuUserX } from 'react-icons/lu';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useOverviewRole from '@/hooks/overview/useOverviewRole';
import SubHeading from '@/components/ui/headings/SubHeading';
import Loading from '@/components/ui/Loading';
import Panel from '@/components/ui/Panel';
import EmptyState from '@/components/ui/EmptyState';
import TodayLessonsList from './components/TodayLessonsList';

import styles from './styles.module.scss';

const TodayLessons = () => {
  const { t, } = useTranslation('overview');
  const { data: user, } = useMeQuery();
  const { role, } = useOverviewRole();

  return (
    <section className={styles.section}>
      <SubHeading level={2} className={styles.title}>{t('today.title')}</SubHeading>
      <Panel variant={'muted'} className={styles.panel}>
        {!user && <Loading />}
        {user && role && <TodayLessonsList role={role} />}
        {user && !role && (
          <EmptyState
            icon={<LuUserX />}
            title={t('today.noProfileTitle')}
            description={t('today.noProfile')}
          />
        )}
      </Panel>
    </section>
  );
};

export default TodayLessons;
