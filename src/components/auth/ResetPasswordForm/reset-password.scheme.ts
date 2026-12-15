import { z } from 'zod';
import { validationError } from '@/i18n/client/validation';

export const resetPasswordSchema = z.object({
  newPassword: z.string()
    .min(8, validationError('minChars', { count: 8, }))
    .max(128, validationError('maxChars', { count: 128, })),
  confirmPassword: z.string(),
})
  .refine((data) => data.confirmPassword === data.newPassword, {
    ...validationError('passwordsMismatch'),
    path: ['confirmPassword'],
  });

export type TResetPasswordForm = z.infer<typeof resetPasswordSchema>;
