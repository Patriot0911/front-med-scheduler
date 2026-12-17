import { z } from 'zod';
import { validationError } from '@/i18n/client/validation';
import { MAX_EXTERNAL_URL_LENGTH, toSafeExternalHref } from '@/lib/external-links';
import { MAX_MEETING_DURATION, MAX_MEETING_MATERIALS, MIN_MEETING_DURATION } from '@/lib/meetings';

export const meetingSchema = z.object({
  title: z.string().trim()
    .min(1, validationError('required'))
    .max(200, validationError('maxChars', { count: 200, })),
  date: z.date(validationError('required')),
  duration: z.string()
    .regex(/^\d+$/, validationError('wholeMinutes'))
    .refine((value) => Number(value) >= MIN_MEETING_DURATION, validationError('minMinutes', { count: MIN_MEETING_DURATION, }))
    .refine((value) => Number(value) <= MAX_MEETING_DURATION, validationError('maxHours', { count: MAX_MEETING_DURATION / 60, })),
  // '' means no link
  meetingUrl: z.string().trim()
    .max(MAX_EXTERNAL_URL_LENGTH, validationError('maxChars', { count: MAX_EXTERNAL_URL_LENGTH, }))
    .refine((url) => !url || toSafeExternalHref(url) !== null, validationError('invalidUrl')),
  notes: z.string().max(10000, validationError('maxChars', { count: 10000, })),
  departmentIds: z.array(z.string()),
  teacherIds: z.array(z.string()),
  materialIds: z.array(z.string()).max(MAX_MEETING_MATERIALS, validationError('maxMaterials', { count: MAX_MEETING_MATERIALS, })),
}).refine(
  ({ departmentIds, teacherIds, }) => departmentIds.length + teacherIds.length > 0,
  { ...validationError('atLeastOneParticipant'), path: ['teacherIds'], },
);

export type TMeetingForm = z.infer<typeof meetingSchema>;
