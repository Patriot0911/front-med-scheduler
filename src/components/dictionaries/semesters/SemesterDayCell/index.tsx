'use client';

import { useTranslation } from 'react-i18next';
import type { ISemesterDayCellProps } from '@/interfaces/dictionaries/semesters-calendar';
import { cn } from '@/lib/cn';
import SemesterBoundaryHandle from '../SemesterBoundaryHandle';

import styles from './styles.module.scss';

const DAY_FORMAT = 'YYYY-MM-DD';

const SemesterDayCell = ({
  day,
  semester,
  isOutside,
  today,
  highlight,
  onDayHover,
  getDayProps,
  getDayHandles,
  variant,
  children,
}: ISemesterDayCellProps) => {
  const { t, } = useTranslation('dictionaries');

  if (isOutside && variant === 'compact') {
    return <span className={styles.blank} aria-hidden />;
  }

  const dayKey = day.format(DAY_FORMAT);
  const date = day.format('D MMMM YYYY');
  const { className: extraClassName, onPointerEnter, ...extraProps } = getDayProps?.(dayKey, semester) ?? {};
  const isDimmed = highlight?.source === 'legend' && highlight.semesterId !== semester?.id;

  return (
    <div
      role={'img'}
      aria-label={semester
        ? t('semesters.calendar.dayLabel', { date, name: semester.name, })
        : t('semesters.calendar.dayBreak', { date, })}
      data-day={dayKey}
      data-semester-id={semester?.id}
      data-tone={semester?.tone}
      data-outside={isOutside || undefined}
      {...extraProps}
      className={cn(
        styles.cell,
        styles[`cell__${variant}`],
        !semester && styles['cell__break'],
        isOutside && styles['cell__outside'],
        dayKey === today && styles['cell__today'],
        isDimmed && styles['cell__dimmed'],
        extraClassName,
      )}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        onDayHover(semester?.id ?? null);
      }}
    >
      <span className={styles.date}>{day.date()}</span>
      {children}
      {getDayHandles?.(dayKey, semester).map((handle) => (
        <SemesterBoundaryHandle key={handle.edge} {...handle} />
      ))}
    </div>
  );
};

export default SemesterDayCell;
