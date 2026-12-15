import dayjs from '@/lib/dayjs';
import type { ISemester, ISemesterPeriodItem, ISemesterPreview } from '@/interfaces/dictionaries/semesters';
import type { ISemesterPeriod } from '@/interfaces/dictionaries/semester-modals';
import type { ISemesterBoundary, ISemesterPeriodDelta, TSemesterEdge } from '@/interfaces/dictionaries/semester-editor';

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
export const getSemesterWeeks = ({ dateFrom, dateTo, }: ISemesterPeriod): number =>
  Math.ceil((dayjs.utc(dateTo).diff(dayjs.utc(dateFrom), 'day') + 1) / 7);

// dayjs parses a bare `YYYY-MM-DD` as local midnight, unlike `new Date()`
export const formatSemesterDay = (day: string): string => dayjs(day).format(DISPLAY_FORMAT);

export const SEMESTER_TONES = 6;

/** Palette tone 1…SEMESTER_TONES by the semester's place among all of them sorted by `dateFrom` */
export const getSemesterTone = (index: number): number => (index % SEMESTER_TONES) + 1;

export const shiftDay = (day: string, days: number): string =>
  dayjs.utc(day).add(days, 'day').format(DAY_FORMAT);

/** The year the academic year (September–August) containing the day starts in */
export const getAcademicYearStart = (day: string): number => {
  const year = Number(day.slice(0, 4));
  return Number(day.slice(5, 7)) >= 9 ? year : year - 1;
};

export const isSemesterInPeriod = (semester: ISemester, dateFrom: string, dateTo: string): boolean =>
  semester.dateFrom <= dateTo && dateFrom <= semester.dateTo;

const toMonday = (day: string) => {
  const date = dayjs.utc(day);
  return date.subtract((date.day() + 6) % 7, 'day');
};

/** Week 1 is the Monday-based week containing `dateFrom` */
export const getSemesterWeekNumber = (semester: ISemester, day: string): number =>
  toMonday(day).diff(toMonday(semester.dateFrom), 'week') + 1;

/**
 * The range from `anchor` towards `target`, cut short before the first day of another semester on the way,
 * so it never covers a taken day. `anchor` itself is expected to be free.
 */
export const clipRangeBySemesters = (
  anchor: string,
  target: string,
  others: ISemester[],
): { dateFrom: string; dateTo: string } => {
  if (target >= anchor) {
    const limit = others
      .filter(({ dateFrom, }) => anchor < dateFrom && dateFrom <= target)
      .reduce<string>((min, { dateFrom, }) => (dateFrom < min ? dateFrom : min), shiftDay(target, 1));
    return { dateFrom: anchor, dateTo: shiftDay(limit, -1), };
  }
  const limit = others
    .filter(({ dateTo, }) => target <= dateTo && dateTo < anchor)
    .reduce<string>((max, { dateTo, }) => (dateTo > max ? dateTo : max), shiftDay(target, -1));
  return { dateFrom: shiftDay(limit, 1), dateTo: anchor, };
};

/** The longest `dateTo − dateFrom` in days the API accepts */
export const MAX_SEMESTER_SPAN_DAYS = 366;

export const getDaysBetween = (from: string, to: string): number => dayjs.utc(to).diff(dayjs.utc(from), 'day');

const earlier = (a: string, b: string) => (a < b ? a : b);
const later = (a: string, b: string) => (a > b ? a : b);

export const clampDay = (day: string, min: string, max: string): string => later(min, earlier(day, max));

/** A new semester's range from a free `anchor` day: no longer than the API allows and not covering other semesters */
export const getSelectionRange = (anchor: string, target: string, semesters: ISemester[]): ISemesterPeriod => {
  const limited = clampDay(
    target,
    shiftDay(anchor, -MAX_SEMESTER_SPAN_DAYS),
    shiftDay(anchor, MAX_SEMESTER_SPAN_DAYS),
  );
  return clipRangeBySemesters(anchor, limited, semesters);
};

/**
 * How far the start or end of a semester may be dragged. A neighbour that starts the day after it ends
 * (or ends the day before it starts) shares the boundary and moves with it, and neither of them may become empty
 * or longer than the API allows; any other semester is a wall.
 */
export const getSemesterBoundary = (
  semesters: ISemester[],
  semesterId: string,
  edge: TSemesterEdge,
): ISemesterBoundary | null => {
  const semester = semesters.find(({ id, }) => id === semesterId);
  if (!semester) return null;
  const others = semesters.filter(({ id, }) => id !== semesterId);
  const span = MAX_SEMESTER_SPAN_DAYS;
  let neighbour: ISemester | null;
  let original: string;
  let min: string;
  let max: string;

  if (edge === 'end') {
    original = semester.dateTo;
    neighbour = others.find(({ dateFrom, }) => dateFrom === shiftDay(semester.dateTo, 1)) ?? null;
    min = semester.dateFrom;
    max = shiftDay(semester.dateFrom, span);
    if (neighbour) {
      min = later(min, shiftDay(neighbour.dateTo, -span - 1));
      max = earlier(max, shiftDay(neighbour.dateTo, -1));
    } else {
      const next = others.filter(({ dateFrom, }) => dateFrom > semester.dateTo)
        .reduce<string | null>((first, { dateFrom, }) => (first && first < dateFrom ? first : dateFrom), null);
      if (next) max = earlier(max, shiftDay(next, -1));
    }
  } else {
    original = semester.dateFrom;
    neighbour = others.find(({ dateTo, }) => dateTo === shiftDay(semester.dateFrom, -1)) ?? null;
    min = shiftDay(semester.dateTo, -span);
    max = semester.dateTo;
    if (neighbour) {
      min = later(min, shiftDay(neighbour.dateFrom, 1));
      max = earlier(max, shiftDay(neighbour.dateFrom, span + 1));
    } else {
      const previous = others.filter(({ dateTo, }) => dateTo < semester.dateFrom)
        .reduce<string | null>((last, { dateTo, }) => (last && last > dateTo ? last : dateTo), null);
      if (previous) min = later(min, shiftDay(previous, 1));
    }
  }

  // periods saved before the limits existed must still be draggable back
  return { semester, edge, neighbour, original, min: earlier(min, original), max: later(max, original), };
};

/** The new periods of the semester and of its neighbour, when they share the boundary, with the edge on `day` */
export const moveSemesterBoundary = (boundary: ISemesterBoundary, day: string): ISemesterPeriodItem[] => {
  const { semester, neighbour, edge, } = boundary;
  const edgeDay = clampDay(day, boundary.min, boundary.max);
  if (edge === 'end') {
    return [
      { id: semester.id, dateFrom: semester.dateFrom, dateTo: edgeDay, },
      ...(neighbour ? [{ id: neighbour.id, dateFrom: shiftDay(edgeDay, 1), dateTo: neighbour.dateTo, }] : []),
    ];
  }
  return [
    { id: semester.id, dateFrom: edgeDay, dateTo: semester.dateTo, },
    ...(neighbour ? [{ id: neighbour.id, dateFrom: neighbour.dateFrom, dateTo: shiftDay(edgeDay, -1), }] : []),
  ];
};

export const getPeriodDelta = (from: ISemesterPeriod, to: ISemesterPeriod): ISemesterPeriodDelta => ({
  days: getDaysBetween(to.dateFrom, to.dateTo) - getDaysBetween(from.dateFrom, from.dateTo),
  weeks: getSemesterWeeks(to),
});

/**
 * One review for periods saved together: overlaps with the semesters that move anyway are dropped,
 * lessons left outside are joined; lessons to attach only make sense for a single semester.
 */
export const mergeSemesterPreviews = (previews: ISemesterPreview[], movingIds: string[]): ISemesterPreview => {
  const overlaps = previews.flatMap((preview) => preview.overlaps)
    .filter(({ id, }, index, all) => !movingIds.includes(id) && all.findIndex((other) => other.id === id) === index);
  const outside = previews.flatMap((preview) => preview.lessonsOutside.items)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  return {
    overlaps,
    lessonsOutside: { items: outside, count: previews.reduce((sum, preview) => sum + preview.lessonsOutside.count, 0), },
    unassignedInside: previews.length === 1 ? previews[0].unassignedInside : { items: [], count: 0, },
  };
};
