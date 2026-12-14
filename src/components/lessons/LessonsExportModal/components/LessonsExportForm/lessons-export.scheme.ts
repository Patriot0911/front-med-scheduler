import { z } from 'zod';
import dayjs from '@/lib/dayjs';
import { MAX_EXPORT_PERIOD_DAYS } from '@/configs/lessons-export.config';
import { isExportPeriodTooLong } from '@/lib/lessons-export';
import { LessonExportColumn } from '@/interfaces/lessons/export';
import { validationError, validationMessage } from '@/i18n/client/validation';

export const lessonsExportSchema = z.object({
  dateFrom: z.date(validationError('required')),
  dateTo: z.date(validationError('required')),
  columns: z.array(z.enum(LessonExportColumn)).min(1, validationError('pickExportColumn')),
}).superRefine(({ dateFrom, dateTo, }, ctx) => {
  if (dayjs(dateTo).isBefore(dateFrom, 'day')) {
    ctx.addIssue({ code: 'custom', path: ['dateTo'], message: validationMessage('notBeforeStart'), });
  } else if (isExportPeriodTooLong(dateFrom, dateTo)) {
    ctx.addIssue({
      code: 'custom',
      path: ['dateTo'],
      message: validationMessage('exportPeriodTooLong', { count: MAX_EXPORT_PERIOD_DAYS, }),
    });
  }
});

export type TLessonsExportForm = z.infer<typeof lessonsExportSchema>;
