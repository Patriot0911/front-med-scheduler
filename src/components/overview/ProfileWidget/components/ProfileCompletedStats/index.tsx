'use client';

import { useTranslation } from 'react-i18next';
import { LuClock3 } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { formatMinutes } from '@/lib/overview';
import type { IProfileCompletedStatsProps, TProfilePeriod } from '@/interfaces/overview/profile';

import styles from './styles.module.scss';

const ProfileCompletedStats = ({ title, periods, }: IProfileCompletedStatsProps) => {
  const { t, } = useTranslation('overview');
  const today = dayjs();

  const getPeriodLabel = (period: TProfilePeriod) => (
    period === 'month'
      ? t('profile.completed.month', { month: today.format('MMMM'), })
      : t('profile.completed.year', { year: today.format('YYYY'), })
  );

  return (
    <section className={styles.completed} data-section={'completed'} aria-label={title}>
      <h3 className={styles.title}>{title}</h3>
      <dl className={styles.periods}>
        {periods.map(({ period, lessons, minutes, }) => (
          <div key={period} className={styles.period} data-period={period}>
            <dt className={styles.label}>{getPeriodLabel(period)}</dt>
            <dd className={styles.lessons}>{t('profile.completed.lessons', { count: lessons, })}</dd>
            {minutes !== undefined && (
              <dd className={styles.time}>
                <LuClock3 aria-hidden />
                {t('profile.completed.time', { time: formatMinutes(minutes), })}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
};

export default ProfileCompletedStats;
