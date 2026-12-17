'use client';

import { CSSProperties, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import dayjs, { DAYJS_LOCALES } from '@/lib/dayjs';
import {
  Calendar as BigCalendar,
  Components,
  EventPropGetter,
  EventProps,
  Messages,
  NavigateAction,
  ToolbarProps,
  View,
} from 'react-big-calendar';
import CalendarToolbar from './CalendarToolbar';
import CalendarEvent from './CalendarEvent';
import { calendarFormats, calendarLocalizer } from './localizer';
import useLocale from '@/i18n/client/useLocale';
import {
  ICalendarEvent,
  ICalendarProps,
  TCalendarEventDensity,
  TCalendarView,
} from '@/interfaces/ui/calendar';
import { cn } from '@/lib/cn';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import styles from './styles.module.scss';

const DEFAULT_VIEWS: TCalendarView[] = ['day', 'week', 'month'];

const DEFAULT_HEIGHT = 'clamp(520px, calc(100dvh - 120px), 1080px)';

const STEP_MINUTES = 30;
const EVENT_PADDING_PX = 8;
const EVENT_LINE_PX = 16;

const getEventDensity = (event: ICalendarEvent<unknown>, slotHeight: number): TCalendarEventDensity => {
  const minutes = dayjs(event.end).diff(event.start, 'minute');
  const heightPx = (minutes / STEP_MINUTES) * slotHeight - EVENT_PADDING_PX;
  const lines = Math.floor(heightPx / EVENT_LINE_PX);

  if (lines >= 3) return 'full';
  if (lines === 2) return 'regular';
  return 'compact';
};

const getEventTooltip = (t: TFunction<'ui'>) => (event: ICalendarEvent<unknown>) => [
  event.title,
  event.subtitle,
  event.category,
  event.allDay
    ? t('calendar.allDay')
    : `${dayjs(event.start).format('HH:mm')} – ${dayjs(event.end).format('HH:mm')}`,
  event.location,
  event.host,
].filter(Boolean).join('\n');

const Calendar = <R,>({
  events,
  view: controlledView,
  defaultView = 'week',
  views = DEFAULT_VIEWS,
  date: controlledDate,
  defaultDate,
  onViewChange,
  onDateChange,
  onEventClick,
  onSlotSelect,
  minHour = 7,
  maxHour = 21,
  slotHeight = 32,
  height = DEFAULT_HEIGHT,
  renderEvent,
  className,
}: ICalendarProps<R>) => {
  const { t, } = useTranslation('ui');
  const { locale, } = useLocale();
  const [innerView, setInnerView] = useState<TCalendarView>(defaultView);
  const [innerDate, setInnerDate] = useState<Date>(() => defaultDate ?? new Date());

  const view = controlledView ?? innerView;
  const date = controlledDate ?? innerDate;

  const handleView = useCallback((next: View) => {
    setInnerView(next as TCalendarView);
    onViewChange?.(next as TCalendarView);
  }, [onViewChange]);

  const handleNavigate = useCallback((next: Date) => {
    setInnerDate(next);
    onDateChange?.(next);
  }, [onDateChange]);

  const { min, max, scrollToTime } = useMemo(() => {
    const today = dayjs().startOf('day');
    return {
      min: today.hour(minHour).toDate(),
      max: today.hour(maxHour).toDate(),
      scrollToTime: dayjs().subtract(1, 'hour').toDate(),
    };
  }, [minHour, maxHour]);

  const components = useMemo<Components<ICalendarEvent<R>>>(() => {
    const renderCustom = renderEvent
      && (({ event }: EventProps<ICalendarEvent<R>>) => <>{renderEvent(event)}</>);

    const timeGridEvent = renderCustom
      || ((props: EventProps<ICalendarEvent<R>>) => (
        <CalendarEvent
          {...(props as EventProps<ICalendarEvent>)}
          density={getEventDensity(props.event, slotHeight)}
        />
      ));

    return {
      toolbar: ({ label, date: tDate, view: tView, onNavigate, onView }: ToolbarProps<ICalendarEvent<R>>) => (
        <CalendarToolbar
          label={label}
          date={tDate}
          view={tView as TCalendarView}
          views={views}
          onNavigate={(action) => onNavigate(action as NavigateAction)}
          onDateSelect={(next) => onNavigate('DATE', next)}
          onViewChange={onView}
        />
      ),
      event: renderCustom || (CalendarEvent as Components<ICalendarEvent<R>>['event']),
      day: { event: timeGridEvent },
      week: { event: timeGridEvent },
      month: {
        event: renderCustom
          || ((props: EventProps<ICalendarEvent<R>>) => (
            <CalendarEvent {...(props as EventProps<ICalendarEvent>)} density="compact" />
          )),
      },
    };
  }, [views, renderEvent, slotHeight]);

  const messages = useMemo<Messages>(() => ({
    showMore: (count) => t('calendar.showMore', { count, }),
  }), [t]);

  const tooltipAccessor = useMemo(() => getEventTooltip(t), [t]);

  const eventPropGetter = useCallback<EventPropGetter<ICalendarEvent<R>>>((event) => ({
    className: `event-${event.type}`,
  }), []);

  return (
    <div
      className={cn(styles.calendar, className)}
      data-view={view}
      style={{ height, '--calendar-slot-height': `${slotHeight}px` } as CSSProperties}
    >
      <BigCalendar<ICalendarEvent<R>>
        localizer={calendarLocalizer}
        culture={DAYJS_LOCALES[locale]}
        formats={calendarFormats}
        events={events}
        view={view}
        views={views}
        date={date}
        onView={handleView}
        onNavigate={handleNavigate}
        onSelectEvent={onEventClick}
        onSelectSlot={onSlotSelect && (({ start, end }) => onSlotSelect({ start, end }))}
        selectable={!!onSlotSelect}
        min={min}
        max={max}
        scrollToTime={scrollToTime}
        step={STEP_MINUTES}
        timeslots={2}
        popup
        messages={messages}
        components={components}
        eventPropGetter={eventPropGetter}
        tooltipAccessor={tooltipAccessor}
      />
    </div>
  );
};

export default Calendar;
