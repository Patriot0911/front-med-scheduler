import { z } from 'zod';
import { validationError } from '@/i18n/client/validation';

export const createDisciplineSchema = (isDepartmentRequired: boolean) => z.object({
  name: z.string().trim()
    .min(2, validationError('minChars', { count: 2, }))
    .max(150, validationError('maxChars', { count: 150, })),
  departmentId: isDepartmentRequired ? z.guid(validationError('pickDepartment')) : z.string(),
  teacherIds: z.array(z.string()).max(500),
});

export type TDisciplineForm = z.infer<ReturnType<typeof createDisciplineSchema>>;
