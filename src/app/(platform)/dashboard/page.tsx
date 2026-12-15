import { Suspense } from 'react';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';
import OverviewStats from '@/components/overview/OverviewStats';
import TodayLessons from '@/components/overview/TodayLessons';

import styles from './styles.module.scss';

const OverviewPage = async () => {
  const tLayout = await getServerTranslation('layout');
  const t = await getServerTranslation('overview');

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Heading level={1}>{tLayout('pages.overview')}</Heading>
        <p className={styles.description}>{t('description')}</p>
      </div>
      <OverviewStats />
      <Suspense fallback={<Loading />}>
        <TodayLessons />
      </Suspense>
    </div>
  );
}

export default OverviewPage;
