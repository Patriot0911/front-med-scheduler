import { validationError } from '@/i18n/client/validation';
import { z } from 'zod';

export const lessonTypeSchema = z.object({
  name: z.string().trim()
    .min(2, validationError('minChars', { count: 2, }))
    .max(100, validationError('maxChars', { count: 100, })),
});

export type TLessonTypeForm = z.infer<typeof lessonTypeSchema>;
