'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { EMPTY_LESSONS_FILTERS, LESSONS_VIEWS } from '@/configs/lessons-views.config';
import useCalendarSearchParams from '@/hooks/calendar/useCalendarSearchParams';
import useLessonsQuery from '@/hooks/queries/lessons/useLessonsQuery';
import useMyMeetingsQuery from '@/hooks/queries/meetings/useMyMeetingsQuery';
import { getErrorMessage } from '@/lib/errors';
import { getCalendarRange, lessonToCalendarEvent } from '@/lib/lessons-calendar';
import { toLessonsParams } from '@/lib/lessons-filters';
import type { IQuerySyncedCalendarProps } from '@/interfaces/lessons/calendar';
import LessonsSection from '../LessonsSection';

import styles from './styles.module.scss';

/** The calendar of a lessons view: date / view from the URL, lessons of the visible range */
const QuerySyncedCalendar = ({
  height,
  view: lessonsView,
  filters = EMPTY_LESSONS_FILTERS,
  search = '',
  onSlotSelect,
  onEdit,
}: IQuerySyncedCalendarProps) => {
  const { t, } = useTranslation(['lessons', 'meetings']);
  const { date, view, setDate, setView, } = useCalendarSearchParams();

  const range = useMemo(() => getCalendarRange(date, view), [date, view]);
  const params = useMemo(() => ({ ...toLessonsParams(filters, search), ...range, }), [filters, search, range]);
  const { data, error, isFetching, } = useLessonsQuery(lessonsView, params);
  const events = useMemo(() => (data?.items ?? []).map(lessonToCalendarEvent), [data]);

  const showsMeetings = !!LESSONS_VIEWS[lessonsView].showsMeetings;
  const meetingsQuery = useMyMeetingsQuery({ from: range.dateFrom, to: range.dateTo, }, showsMeetings);
  const meetings = showsMeetings ? meetingsQuery.data : undefined;

  return (
    <div className={styles.wrapper}>
      {error && (
        <p className={styles.error} role={'alert'}>
          {t('loadError', { error: getErrorMessage(error), })}
        </p>
      )}
      {showsMeetings && meetingsQuery.error && (
        <p className={styles.error} role={'alert'}>
          {t('meetings:calendarLoadError', { error: getErrorMessage(meetingsQuery.error), })}
        </p>
      )}
      <LessonsSection
        height={height}
        date={date}
        view={view}
        onDateChange={setDate}
        onViewChange={setView}
        events={events}
        meetings={meetings}
        isFetching={isFetching || (showsMeetings && meetingsQuery.isFetching)}
        onSlotSelect={onSlotSelect}
        onEdit={onEdit}
        hideMaterials={lessonsView === 'admin'}
      />
    </div>
  );
};

export default QuerySyncedCalendar;
