import { z } from 'zod';
import { validationError } from '@/i18n/client/validation';
import { MAX_EXTERNAL_URL_LENGTH, toSafeExternalHref } from '@/lib/external-links';

export const materialSchema = z.object({
  title: z.string().trim()
    .min(1, validationError('required'))
    .max(200, validationError('maxChars', { count: 200, })),
  url: z.string().trim()
    .min(1, validationError('required'))
    .max(MAX_EXTERNAL_URL_LENGTH, validationError('maxChars', { count: MAX_EXTERNAL_URL_LENGTH, }))
    .refine((url) => toSafeExternalHref(url) !== null, validationError('invalidUrl')),
  description: z.string().trim()
    .max(2000, validationError('maxChars', { count: 2000, })),
});

export type TMaterialForm = z.infer<typeof materialSchema>;
