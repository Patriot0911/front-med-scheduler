import { z } from 'zod';
import { validationError } from '@/i18n/client/validation';

export const userPasswordSchema = z.object({
  password: z.string()
    .min(8, validationError('minChars', { count: 8, }))
    .max(128, validationError('maxChars', { count: 128, })),
});

export type TUserPasswordForm = z.infer<typeof userPasswordSchema>;
