'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import dayjs from '@/lib/dayjs';
import Calendar from '@/components/ui/Calendar';
import { cn } from '@/lib/cn';
import { startOfWeek } from '@/lib/calendar-grid';
import { meetingToCalendarEvent } from '@/lib/meetings';
import type { ICalendarEvent } from '@/interfaces/ui/calendar';
import type { IMeeting } from '@/interfaces/meetings/meeting';
import type { IMeetingModalsState } from '@/interfaces/meetings/components';
import MeetingModals from '@/components/meetings/MeetingModals';
import type { ILesson } from '@/interfaces/lessons/lesson';
import type { ILessonsCalendarProps } from '@/interfaces/lessons/calendar';
import LessonDetailsModal from '../LessonDetailsModal';
import WeekLessonsModal from '../WeekLessonsModal';

import styles from './styles.module.scss';

type TDetailsState = { isOpen: boolean; lesson: ILesson | null };
type TWeekState = { isOpen: boolean; day: Date | null };

const LessonsCalendar = ({ events, meetings, isFetching, onEdit, onSlotSelect, hideMaterials, ...props }: ILessonsCalendarProps) => {
  const { t, } = useTranslation('meetings');
  // the lesson / day is kept after closing so the modal keeps its content during the exit animation
  const [details, setDetails] = useState<TDetailsState>({ isOpen: false, lesson: null, });
  const [week, setWeek] = useState<TWeekState>({ isOpen: false, day: null, });
  const [meetingModals, setMeetingModals] = useState<IMeetingModalsState>({ modal: null, meeting: null, });
  const allEvents = useMemo((): ICalendarEvent<ILesson | IMeeting>[] => [
    ...events,
    ...(meetings ?? []).map((meeting) => meetingToCalendarEvent(meeting, t('kind'))),
  ], [events, meetings, t]);
  const isMonth = props.view === 'month';
  const lessons = events.map((event) => event.resource).filter((lesson): lesson is ILesson => !!lesson);

  // the modal closes first, then the form opens for the lesson
  const editFromModal = (lesson: ILesson, close: () => void) => {
    close();
    onEdit?.(lesson);
  };

  // month view: a click on a day opens its week; the other views create a lesson there (when allowed)
  const selectSlot = isMonth
    ? ({ start, }: { start: Date }) => setWeek({ isOpen: true, day: start, })
    : onSlotSelect;

  return (
    <>
      <Calendar<ILesson | IMeeting>
        {...props}
        className={cn(styles.calendar, isFetching && styles.fetching)}
        events={allEvents}
        defaultView={'week'}
        onEventClick={(event) => {
          if (event.type === 'meeting') {
            const meeting = meetings?.find(({ id, }) => id === event.id);
            if (meeting) setMeetingModals({ modal: 'details', meeting, });
            return;
          }
          setDetails({ isOpen: true, lesson: lessons.find(({ id, }) => id === event.id) ?? null, });
        }}
        onSlotSelect={selectSlot}
      />
      <LessonDetailsModal
        isOpen={details.isOpen}
        lesson={details.lesson}
        hideMaterials={hideMaterials}
        onClose={() => setDetails((prev) => ({ ...prev, isOpen: false, }))}
        onEdit={onEdit && ((lesson) => editFromModal(lesson, () => setDetails((prev) => ({ ...prev, isOpen: false, }))))}
      />
      {meetings && <MeetingModals source={'teacher'} state={meetingModals} onChange={setMeetingModals} />}
      <WeekLessonsModal
        isOpen={week.isOpen}
        weekStart={week.day ? startOfWeek(dayjs(week.day)).toDate() : null}
        lessons={lessons}
        hideMaterials={hideMaterials}
        onClose={() => setWeek((prev) => ({ ...prev, isOpen: false, }))}
        onEdit={onEdit && ((lesson) => editFromModal(lesson, () => setWeek((prev) => ({ ...prev, isOpen: false, }))))}
        onCreate={onSlotSelect && week.day ? () => {
          const day = dayjs(week.day).startOf('day');
          setWeek((prev) => ({ ...prev, isOpen: false, }));
          onSlotSelect({ start: day.toDate(), end: day.add(1, 'day').toDate(), });
        } : undefined}
      />
    </>
  );
};

export default LessonsCalendar;
