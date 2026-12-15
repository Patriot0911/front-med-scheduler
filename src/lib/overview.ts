import type { TFunction } from 'i18next';
import dayjs from '@/lib/dayjs';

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
