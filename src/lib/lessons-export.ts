import dayjs from '@/lib/dayjs';
import { MAX_EXPORT_PERIOD_DAYS } from '@/configs/lessons-export.config';
import type { IExportPeriod, ILessonExportParams } from '@/interfaces/lessons/export';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days in the browser's time zone, as the API takes them */
export const toExportPeriod = (from: Date, to: Date) => ({
  dateFrom: dayjs(from).startOf('day').toISOString(),
  dateTo: dayjs(to).endOf('day').toISOString(),
});

export const isExportPeriodTooLong = (from: Date, to: Date) => {
  const { dateFrom, dateTo, } = toExportPeriod(from, to);
  return dayjs(dateTo).diff(dateFrom) > MAX_EXPORT_PERIOD_DAYS * DAY_MS;
};

export const isSameExportPeriod = (a: IExportPeriod, b: IExportPeriod) =>
  dayjs(a.from).isSame(b.from, 'day') && dayjs(a.to).isSame(b.to, 'day');

export const getBrowserTimeZone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
};

export const getExportFileName = ({ dateFrom, dateTo, }: Pick<ILessonExportParams, 'dateFrom' | 'dateTo'>) =>
  `lessons_${dayjs(dateFrom).format('YYYY-MM-DD')}_${dayjs(dateTo).format('YYYY-MM-DD')}.xlsx`;
