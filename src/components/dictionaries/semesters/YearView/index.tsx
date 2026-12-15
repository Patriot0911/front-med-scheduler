'use client';

import { useTranslation } from 'react-i18next';
import dayjs from '@/lib/dayjs';
import { findSemesterByDay } from '@/lib/semesters';
import type { ISemestersYearViewProps } from '@/interfaces/dictionaries/semesters-calendar';
import MonthGrid from '@/components/ui/MonthGrid';
import SemesterDayCell from '../SemesterDayCell';

import styles from './styles.module.scss';

const YearView = ({
  yearStart,
  semesters,
  today,
  highlight,
  onDayHover,
  onMonthOpen,
  getDayProps,
  getDayHandles,
}: ISemestersYearViewProps) => {
  const { t, } = useTranslation('dictionaries');
  const september = dayjs(`${yearStart}-09-01`);
  const months = Array.from({ length: 12, }, (_, index) => september.add(index, 'month'));

  return (
    <div className={styles.year} onPointerLeave={() => onDayHover(null)}>
      {months.map((month) => {
        const title = month.format('MMMM YYYY');
        return (
          <section key={month.valueOf()} className={styles.month}>
            <button
              type={'button'}
              className={styles.title}
              aria-label={t('semesters.calendar.openMonth', { month: title, })}
              onClick={() => onMonthOpen(month)}
            >
              {title}
            </button>
            <MonthGrid
              month={month}
              renderDay={(day, { isOutside, }) => (
                <SemesterDayCell
                  variant={'compact'}
                  day={day}
                  isOutside={isOutside}
                  semester={findSemesterByDay(semesters, day.format('YYYY-MM-DD'))}
                  today={today}
                  highlight={highlight}
                  onDayHover={onDayHover}
                  getDayProps={getDayProps}
                  getDayHandles={getDayHandles}
                />
              )}
            />
          </section>
        );
      })}
    </div>
  );
};

export default YearView;
