import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import OverviewStats from '@/components/overview/OverviewStats';
import OverviewRoleSwitch from '@/components/overview/OverviewRoleSwitch';
import TodayLessons from '@/components/overview/TodayLessons';
import NextMeetingCard from '@/components/overview/NextMeetingCard';

import styles from './styles.module.scss';

const OverviewPage = async () => {
  const tLayout = await getServerTranslation('layout');
  const t = await getServerTranslation('overview');

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles['title-row']}>
          <Heading level={1} className={styles.title}>{tLayout('pages.overview')}</Heading>
          <OverviewRoleSwitch />
        </div>
        <p className={styles.description}>{t('description')}</p>
      </div>
      <OverviewStats />
      <NextMeetingCard />
      <TodayLessons />
    </div>
  );
}

export default OverviewPage;
