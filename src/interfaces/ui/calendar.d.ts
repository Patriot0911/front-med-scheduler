import { ReactNode } from 'react';

export type TCalendarView = 'day' | 'week' | 'month';

export type TCalendarEventType = 'lesson' | 'lecture' | 'exam' | 'event' | 'meeting';

export type TCalendarEventDensity = 'compact' | 'regular' | 'full';

export interface ICalendarEvent<R = unknown> {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: TCalendarEventType;
  allDay?: boolean;
  /** A small icon before the title, to tell kinds of events apart besides the color */
  icon?: ReactNode;
  /** A short kind of the event, shown next to its time */
  category?: string;
  /** Shown only in the tooltip, under the title */
  subtitle?: string;
  location?: string;
  host?: string;
  description?: string;
  resource?: R;
};

export interface ICalendarProps<R = unknown> {
  events: ICalendarEvent<R>[];
  view?: TCalendarView;
  defaultView?: TCalendarView;
  views?: TCalendarView[];
  date?: Date;
  defaultDate?: Date;
  onViewChange?: (view: TCalendarView) => void;
  onDateChange?: (date: Date) => void;
  onEventClick?: (event: ICalendarEvent<R>) => void;
  onSlotSelect?: (slot: { start: Date; end: Date }) => void;
  minHour?: number;
  maxHour?: number;
  slotHeight?: number;
  height?: number | string;
  renderEvent?: (event: ICalendarEvent<R>) => ReactNode;
  className?: string;
};

export interface ICalendarToolbarProps {
  label: string;
  date: Date;
  view: TCalendarView;
  views: TCalendarView[];
  onNavigate: (action: 'PREV' | 'NEXT' | 'TODAY') => void;
  onDateSelect: (date: Date) => void;
  onViewChange: (view: TCalendarView) => void;
};
