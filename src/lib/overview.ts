import type { TFunction } from 'i18next';
import dayjs from '@/lib/dayjs';
import { getDaysBetween, getSemesterWeekNumber } from '@/lib/semesters';
import type { ISemester } from '@/interfaces/dictionaries/semesters';
import type { ISemesterProgress } from '@/interfaces/overview/stats';
import type { IAuthUser } from '@/interfaces/auth/user';
import type { TOverviewRole } from '@/interfaces/stats/overview';

/**
 * Time until a lesson: an exact countdown on the same day («in 2 h 15 min»), «tomorrow at 09:00»,
 * otherwise whole days («in 3 days»)
 */
export const formatTimeUntil = (date: string, now: number, t: TFunction<'overview'>): string => {
  const start = dayjs(date);
  const current = dayjs(now);
  const minutesLeft = start.diff(current, 'minute');

  if (minutesLeft < 1) return start.from(current);

  if (start.isSame(current, 'day')) {
    const hours = Math.floor(minutesLeft / 60);
    const minutes = minutesLeft % 60;
    if (!hours) return t('relative.minutes', { minutes, });
    if (!minutes) return t('relative.hours', { hours, });
    return t('relative.hoursMinutes', { hours, minutes, });
  }

  if (start.isSame(current.add(1, 'day'), 'day')) {
    return t('relative.tomorrowAt', { time: start.format('HH:mm'), });
  }

  return t('relative.days', { count: start.startOf('day').diff(current.startOf('day'), 'day'), });
};

export const getLocalDayRange = (now: number) => {
  const day = dayjs(now);
  return { dateFrom: day.startOf('day').toISOString(), dateTo: day.endOf('day').toISOString(), };
};

export const getSemesterProgress = (semester: ISemester, today: string): ISemesterProgress => {
  const totalDays = getDaysBetween(semester.dateFrom, semester.dateTo) + 1;
  const daysLeft = Math.max(getDaysBetween(today, semester.dateTo), 0);
  return {
    week: getSemesterWeekNumber(semester, today),
    weeks: getSemesterWeekNumber(semester, semester.dateTo),
    daysLeft,
    progress: (totalDays - daysLeft) / totalDays,
  };
};

/** `h:mm` */
export const formatMinutes = (minutes: number): string =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

/** The same conditions as `personal.teaching` / `personal.studying` of `GET /stats/overview`, teacher first */
export const getAvailableOverviewRoles = (user: IAuthUser | null): TOverviewRole[] => [
  ...(user?.teacher ? ['teaching' as const] : []),
  ...(user?.student?.studentGroupId ? ['studying' as const] : []),
];
