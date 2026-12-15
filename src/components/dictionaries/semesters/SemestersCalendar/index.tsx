'use client';

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuChevronLeft, LuChevronRight, LuPlus } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { getErrorMessage } from '@/lib/errors';
import {
  getAcademicYearStart,
  getScheduleToday,
  getSemesterTone,
  isSemesterInPeriod,
  sortSemesters,
} from '@/lib/semesters';
import type {
  ICalendarSemester,
  ISemesterHighlight,
  ISemestersCalendarProps,
  TSemestersCalendarScale,
} from '@/interfaces/dictionaries/semesters-calendar';
import type { ITabItem } from '@/interfaces/ui/tabs';
import useTabParam from '@/hooks/shared/useTabParam';
import useSemestersDictionaryQuery from '@/hooks/queries/dictionaries/useSemestersDictionaryQuery';
import useSemestersInPeriodQuery from '@/hooks/queries/semesters/useSemestersInPeriodQuery';
import useSemesterEditor from '@/hooks/semesters/useSemesterEditor';
import Tabs from '@/components/ui/Tabs';
import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import YearView from '../YearView';
import MonthView from '../MonthView';
import SemestersLegend from '../SemestersLegend';
import SemesterBoundaryReview from '../SemesterBoundaryReview';
import SemesterFormModal from '@/components/dictionaries/forms/SemesterFormModal';

import styles from './styles.module.scss';

const SCALES: TSemestersCalendarScale[] = ['year', 'month'];
const DAY_FORMAT = 'YYYY-MM-DD';

const SemestersCalendar = ({ canManage, }: ISemestersCalendarProps) => {
  const { t, } = useTranslation('dictionaries');
  const { tab: scale = 'year', setTab: setScale, } = useTabParam(SCALES, 'scale');
  const [today] = useState(getScheduleToday);
  const [month, setMonth] = useState(() => dayjs(today).startOf('month'));
  const [highlight, setHighlight] = useState<ISemesterHighlight | null>(null);

  const yearStart = getAcademicYearStart(month.format(DAY_FORMAT));
  const period = scale === 'year'
    ? { dateFrom: `${yearStart}-09-01`, dateTo: `${yearStart + 1}-08-31`, }
    : { dateFrom: month.startOf('month').format(DAY_FORMAT), dateTo: month.endOf('month').format(DAY_FORMAT), };

  const dictionary = useSemestersDictionaryQuery();
  const { data: counts, } = useSemestersInPeriodQuery(period.dateFrom, period.dateTo);

  const semesters = useMemo((): ICalendarSemester[] => {
    const countById = new Map(counts?.items.map(({ id, lessonsCount, }) => [id, lessonsCount]));
    return sortSemesters(dictionary.data ?? []).map((semester, index) => ({
      ...semester,
      tone: getSemesterTone(index),
      lessonsCount: countById.get(semester.id) ?? null,
    }));
  }, [dictionary.data, counts]);
  const { setContainer, ...editor } = useSemesterEditor({ semesters, enabled: canManage, period, today, });
  const visibleSemesters = editor.semesters.filter((semester) => isSemesterInPeriod(semester, period.dateFrom, period.dateTo));

  const step = scale === 'year' ? 12 : 1;
  const scales = SCALES.map((key): ITabItem<TSemestersCalendarScale> => ({
    key,
    data: key,
    label: t(`semesters.calendar.scales.${key}`),
  }));

  const hoverDay = (semesterId: string | null) => setHighlight((prev) => {
    if (prev?.source === 'legend') return prev;
    if (prev?.semesterId === semesterId) return prev;
    return semesterId ? { semesterId, source: 'day', } : null;
  });
  const highlightFromLegend = (semesterId: string | null) =>
    setHighlight(semesterId ? { semesterId, source: 'legend', } : null);

  if (dictionary.isPending) {
    return <Loading />;
  }

  if (dictionary.isError) {
    return <p className={styles.error}>{getErrorMessage(dictionary.error, t('semesters.calendar.loadError'))}</p>;
  }

  const viewProps = {
    semesters: editor.semesters,
    today,
    highlight,
    onDayHover: hoverDay,
    getDayProps: editor.getDayProps,
    getDayHandles: editor.getDayHandles,
  };

  return (
    <div className={styles.calendar}>
      <p className={styles.description}>{t('semesters.calendar.description')}</p>

      <div className={styles.toolbar}>
        <Tabs items={scales} value={scale} onChange={setScale} variant={'underline'} />
        <div className={styles.nav}>
          <Button
            variant={'ghost'}
            aria-label={t(scale === 'year' ? 'semesters.calendar.previousYear' : 'semesters.calendar.previousMonth')}
            onClick={() => setMonth((current) => current.subtract(step, 'month'))}
          >
            <LuChevronLeft />
          </Button>
          <span className={styles.title} aria-live={'polite'}>
            {scale === 'year'
              ? t('semesters.calendar.academicYear', { from: yearStart, to: yearStart + 1, })
              : month.format('MMMM YYYY')}
          </span>
          <Button
            variant={'ghost'}
            aria-label={t(scale === 'year' ? 'semesters.calendar.nextYear' : 'semesters.calendar.nextMonth')}
            onClick={() => setMonth((current) => current.add(step, 'month'))}
          >
            <LuChevronRight />
          </Button>
          <Button variant={'secondary'} onClick={() => setMonth(dayjs(today).startOf('month'))}>
            {t('semesters.calendar.today')}
          </Button>
          {canManage && (
            <Button leftIcon={<LuPlus />} onClick={editor.openCreateForm}>
              {t('semesters.add')}
            </Button>
          )}
        </div>
      </div>

      {canManage && (
        <p className={styles.status} aria-live={'polite'}>
          {editor.status ?? t('semesters.editor.instructions')}
        </p>
      )}

      <div className={styles.body}>
        <div ref={setContainer} className={styles.view}>
          {scale === 'year'
            ? (
              <YearView
                {...viewProps}
                yearStart={yearStart}
                onMonthOpen={(next) => {
                  setMonth(next);
                  setScale('month');
                }}
              />
            )
            : <MonthView {...viewProps} month={month} />}
        </div>
        <SemestersLegend
          semesters={visibleSemesters}
          today={today}
          highlight={highlight}
          onHighlight={highlightFromLegend}
        />
      </div>

      {canManage && (
        <>
          <SemesterFormModal
            isOpen={editor.form.isOpen}
            item={editor.form.item}
            initialPeriod={editor.form.initialPeriod}
            onClose={editor.closeForm}
          />
          <SemesterBoundaryReview {...editor.review} />
        </>
      )}
    </div>
  );
};

export default SemestersCalendar;
