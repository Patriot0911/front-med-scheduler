import dayjs from '@/lib/dayjs';
import {
  LessonExportColumn,
  LessonExportKind,
  type IExportPeriodPreset,
  type ILessonsExportConfig,
  type TLessonsExportView,
} from '@/interfaces/lessons/export';

export const EXPORT_MAX_LESSONS = 20000;
export const MAX_EXPORT_PERIOD_DAYS = 366;

export const LESSONS_EXPORTS: Record<TLessonsExportView, ILessonsExportConfig> = {
  department: { kinds: [LessonExportKind.FilteredList], },
  admin: { kinds: [LessonExportKind.FilteredList], },
};

export const EXPORT_COLUMNS: LessonExportColumn[] = Object.values(LessonExportColumn);

export const DEFAULT_EXPORT_COLUMNS: LessonExportColumn[] = EXPORT_COLUMNS
  .filter((column) => column !== LessonExportColumn.Visibility);

export const EXPORT_PERIOD_PRESETS: IExportPeriodPreset[] = [
  {
    key: 'thisWeek',
    getPeriod: () => ({ from: dayjs().startOf('week').toDate(), to: dayjs().endOf('week').toDate(), }),
  },
  {
    key: 'thisMonth',
    getPeriod: () => ({ from: dayjs().startOf('month').toDate(), to: dayjs().endOf('month').toDate(), }),
  },
  {
    key: 'visibleRange',
    getPeriod: (visiblePeriod) => visiblePeriod,
  },
];
