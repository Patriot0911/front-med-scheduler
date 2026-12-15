import type { HTMLAttributes, ReactNode } from 'react';
import type { Dayjs } from 'dayjs';
import type { ISemester } from './semesters';
import type { TSemesterDayHandlesGetter } from './semester-editor';

export type TSemestersCalendarScale = 'year' | 'month';

export interface ICalendarSemester extends ISemester {
  /** Palette tone, 1…SEMESTER_TONES */
  tone: number;
  /** `null` while the counts load or when they failed */
  lessonsCount: number | null;
};

export interface ISemesterHighlight {
  semesterId: string;
  /** Hovering the legend dims the other days; hovering a day only marks its legend item */
  source: 'legend' | 'day';
};

export type TSemesterDayAttributes = HTMLAttributes<HTMLElement> & { [key: `data-${string}`]: string | number | undefined };

/** Extra attributes and handlers for each day cell, e.g. pointer events of a range selection */
export type TSemesterDayPropsGetter = (day: string, semester: ICalendarSemester | null) => TSemesterDayAttributes;

export interface ISemestersCalendarProps {
  /** Turns on the editor: range selection, boundary handles, forms */
  canManage: boolean;
};

export interface ISemestersCalendarViewProps {
  semesters: ICalendarSemester[];
  /** `YYYY-MM-DD` in the schedule time zone */
  today: string;
  highlight: ISemesterHighlight | null;
  onDayHover: (semesterId: string | null) => void;
  getDayProps?: TSemesterDayPropsGetter;
  getDayHandles?: TSemesterDayHandlesGetter;
};

export interface ISemestersYearViewProps extends ISemestersCalendarViewProps {
  /** The September the academic year starts in */
  yearStart: number;
  onMonthOpen: (month: Dayjs) => void;
};

export interface ISemestersMonthViewProps extends ISemestersCalendarViewProps {
  month: Dayjs;
};

export interface ISemesterDayCellProps {
  day: Dayjs;
  semester: ICalendarSemester | null;
  isOutside: boolean;
  today: string;
  highlight: ISemesterHighlight | null;
  onDayHover: (semesterId: string | null) => void;
  getDayProps?: TSemesterDayPropsGetter;
  getDayHandles?: TSemesterDayHandlesGetter;
  variant: 'compact' | 'large';
  children?: ReactNode;
};

export interface ISemestersLegendProps {
  semesters: ICalendarSemester[];
  today: string;
  highlight: ISemesterHighlight | null;
  onHighlight: (semesterId: string | null) => void;
};
