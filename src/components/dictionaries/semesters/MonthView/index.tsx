'use client';

import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { Dayjs } from 'dayjs';
import { findSemesterByDay, getSemesterWeekNumber, shiftDay } from '@/lib/semesters';
import type { ICalendarSemester, ISemestersMonthViewProps } from '@/interfaces/dictionaries/semesters-calendar';
import MonthGrid from '@/components/ui/MonthGrid';
import SemesterDayCell from '../SemesterDayCell';

import styles from './styles.module.scss';

const DAY_FORMAT = 'YYYY-MM-DD';

/** Days from `dayKey` to the end of its row (Sunday) that are still in the semester */
const getRowSpan = (day: Dayjs, dayKey: string, semester: ICalendarSemester) => {
  const daysToSunday = 6 - ((day.day() + 6) % 7);
  let span = 1;
  while (span <= daysToSunday && shiftDay(dayKey, span) <= semester.dateTo) span += 1;
  return span;
};

const MonthView = ({
  month,
  semesters,
  today,
  highlight,
  onDayHover,
  getDayProps,
  getDayHandles,
}: ISemestersMonthViewProps) => {
  const { t, } = useTranslation('dictionaries');
  const monthStart = month.startOf('month').format(DAY_FORMAT);

  const renderWeekLabel = (week: Dayjs[]) => {
    const firstDay = week.map((day) => day.format(DAY_FORMAT))
      .map((dayKey) => ({ dayKey, semester: findSemesterByDay(semesters, dayKey), }))
      .find(({ semester, }) => !!semester);
    if (!firstDay?.semester) return null;
    const number = getSemesterWeekNumber(firstDay.semester, firstDay.dayKey);
    return (
      <abbr
        className={styles.week}
        data-tone={firstDay.semester.tone}
        title={t('semesters.calendar.weekLabel', { number, name: firstDay.semester.name, })}
      >
        {t('semesters.calendar.weekShort', { number, })}
      </abbr>
    );
  };

  return (
    <div className={styles.month} onPointerLeave={() => onDayHover(null)}>
      <MonthGrid
        month={month}
        renderWeekLabel={renderWeekLabel}
        renderDay={(day, { isOutside, }) => {
          const dayKey = day.format(DAY_FORMAT);
          const semester = findSemesterByDay(semesters, dayKey);
          const isLabelDay = !!semester && !isOutside
            && dayKey === (semester.dateFrom > monthStart ? semester.dateFrom : monthStart);
          return (
            <SemesterDayCell
              variant={'large'}
              day={day}
              isOutside={isOutside}
              semester={semester}
              today={today}
              highlight={highlight}
              onDayHover={onDayHover}
              getDayProps={getDayProps}
              getDayHandles={getDayHandles}
            >
              {semester && (
                <span className={styles.bar} aria-hidden>
                  {isLabelDay && (
                    <span
                      className={styles['bar-label']}
                      style={{ '--span': getRowSpan(day, dayKey, semester), } as CSSProperties}
                    >
                      {semester.name}
                    </span>
                  )}
                </span>
              )}
            </SemesterDayCell>
          );
        }}
      />
    </div>
  );
};

export default MonthView;
