'use client';

import { useTranslation } from 'react-i18next';
import { formatSemesterDay, getSemesterWeeks, isDayInSemester } from '@/lib/semesters';
import type { ISemestersLegendProps } from '@/interfaces/dictionaries/semesters-calendar';
import { cn } from '@/lib/cn';

import styles from './styles.module.scss';

const SemestersLegend = ({ semesters, today, highlight, onHighlight, }: ISemestersLegendProps) => {
  const { t, } = useTranslation('dictionaries');

  return (
    <aside className={styles.legend}>
      <h3 className={styles.title}>{t('semesters.calendar.legendTitle')}</h3>
      {semesters.length === 0
        ? <p className={styles.empty}>{t('semesters.calendar.legendEmpty')}</p>
        : (
          <ul className={styles.list}>
            {semesters.map((semester) => (
              <li
                key={semester.id}
                tabIndex={0}
                data-tone={semester.tone}
                className={cn(styles.item, highlight?.semesterId === semester.id && styles['item__active'])}
                onPointerEnter={() => onHighlight(semester.id)}
                onPointerLeave={() => onHighlight(null)}
                onFocus={() => onHighlight(semester.id)}
                onBlur={() => onHighlight(null)}
              >
                <span className={styles.swatch} aria-hidden />
                <span className={styles.body}>
                  <span className={styles.name}>
                    {semester.name}
                    {isDayInSemester(today, semester) && (
                      <span className={styles.badge}>{t('semesters.current')}</span>
                    )}
                  </span>
                  <span className={styles.meta}>
                    <span>
                      {t('semesters.calendar.period', {
                        dateFrom: formatSemesterDay(semester.dateFrom),
                        dateTo: formatSemesterDay(semester.dateTo),
                      })}
                    </span>
                    <span>{t('semesters.calendar.weeks', { count: getSemesterWeeks(semester), })}</span>
                    {semester.lessonsCount !== null && (
                      <span>{t('semesters.calendar.lessons', { count: semester.lessonsCount, })}</span>
                    )}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      <p className={styles.item}>
        <span className={cn(styles.swatch, styles['swatch__break'])} aria-hidden />
        <span className={styles.meta}>{t('semesters.calendar.break')}</span>
      </p>
    </aside>
  );
};

export default SemestersLegend;
