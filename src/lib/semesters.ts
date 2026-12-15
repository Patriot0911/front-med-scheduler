import dayjs from '@/lib/dayjs';
import type { ISemester } from '@/interfaces/dictionaries/semesters';

export const SCHEDULE_TZ = 'Europe/Kyiv';

const DAY_FORMAT = 'YYYY-MM-DD';
const DISPLAY_FORMAT = 'DD.MM.YYYY';

/** The schedule day (`YYYY-MM-DD` in `SCHEDULE_TZ`) of a lesson's date */
export const toScheduleDay = (date: string | Date): string => dayjs(date).tz(SCHEDULE_TZ).format(DAY_FORMAT);

export const getScheduleToday = (): string => toScheduleDay(new Date());

// `YYYY-MM-DD` strings compare in date order
export const isDayInSemester = (day: string, semester: ISemester): boolean =>
  semester.dateFrom <= day && day <= semester.dateTo;

export const findSemesterByDay = <T extends ISemester>(semesters: T[], day: string): T | null =>
  semesters.find((semester) => isDayInSemester(day, semester)) ?? null;

export const sortSemesters = <T extends ISemester>(semesters: T[]): T[] =>
  [...semesters].sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));

// parsed as UTC so a DST change in between doesn't shorten the period by an hour
export const getSemesterWeeks = ({ dateFrom, dateTo, }: ISemester): number =>
  Math.ceil((dayjs.utc(dateTo).diff(dayjs.utc(dateFrom), 'day') + 1) / 7);

// dayjs parses a bare `YYYY-MM-DD` as local midnight, unlike `new Date()`
export const formatSemesterDay = (day: string): string => dayjs(day).format(DISPLAY_FORMAT);
