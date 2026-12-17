import { z } from 'zod';
import dayjs from '@/lib/dayjs';
import { buildSeriesDates, MAX_SERIES_LESSONS } from '@/lib/lesson-recurrence';
import { LessonVisibility, type TSemesterMode } from '@/interfaces/lessons/lesson';
import { validationError, validationMessage } from '@/i18n/client/validation';

interface ILessonSchemaContext {
  /** teacher id → their department, from the teachers dictionary */
  teacherDepartments: Map<string, string | null>;
  /** Departments a lesson being edited already has: they stay allowed, as on the API */
  keptDepartmentIds?: string[];
  /** The admin panel: any departments, any lesson group */
  isAdmin?: boolean;
};

const RECURRENCE_PATTERNS = ['none', 'daily', 'weekly', 'biweekly', 'custom'] as const;
const GROUP_MODES = ['new', 'existing'] as const;
const SEMESTER_MODES = ['none', 'fixed', 'by-date'] as const satisfies readonly TSemesterMode[];

// the author is always among the teachers: the field locks them in
export const createLessonSchema = ({
  teacherDepartments, keptDepartmentIds = [], isAdmin = false,
}: ILessonSchemaContext) => z.object({
  name: z.string().trim().min(1, validationError('required')),
  lessonTypeId: z.guid(validationError('pickLessonType')),
  // '' means no discipline
  disciplineId: z.string(),
  start: z.date(validationError('required')),
  duration: z.string()
    .regex(/^\d+$/, validationError('wholeMinutes'))
    .refine((value) => Number(value) >= 5, validationError('minMinutes', { count: 5, }))
    .refine((value) => Number(value) <= 24 * 60, validationError('maxHours', { count: 24, })),
  teacherIds: z.array(z.string()).min(1, validationError('atLeastOneTeacher')),
  studentGroupIds: z.array(z.string()),
  // '' means no semester
  semesterId: z.string(),
  departmentIds: z.array(z.string()),
  visibility: z.enum(LessonVisibility),
  note: z.string(),
  // the lesson (or a series of them) in a lesson group, see RecurrenceSection
  isRecurring: z.boolean(),
  groupMode: z.enum(GROUP_MODES),
  groupName: z.string(),
  existingGroupId: z.string(),
  semesterMode: z.enum(SEMESTER_MODES),
  // editing: the lesson's group, '' for none
  lessonGroupId: z.string(),
  recurrencePattern: z.enum(RECURRENCE_PATTERNS),
  recurrenceUntil: z.date().nullable(),
  // '0' = Monday … '6' = Sunday
  recurrenceWeekdays: z.array(z.string()),
  recurrenceDates: z.array(z.date()),
}).superRefine((form, ctx) => {
  // the API accepts only departments of the lesson teachers
  const allowed = new Set([...form.teacherIds.map((id) => teacherDepartments.get(id)), ...keptDepartmentIds]);
  if (!isAdmin && form.departmentIds.some((id) => !allowed.has(id))) {
    ctx.addIssue({ code: 'custom', path: ['departmentIds'], message: validationMessage('onlyTeacherDepartments'), });
  }

  if (!form.isRecurring) return;
  if (form.groupMode === 'new' && form.groupName.trim().length < 3) {
    ctx.addIssue({ code: 'custom', path: ['groupName'], message: validationMessage('groupNameMin', { count: 3, }), });
  }
  if (form.groupMode === 'existing' && !form.existingGroupId) {
    ctx.addIssue({ code: 'custom', path: ['existingGroupId'], message: validationMessage(isAdmin ? 'pickLessonGroup' : 'pickOwnGroup'), });
  }
  // no repeats: the group gets only this lesson
  if (form.recurrencePattern === 'none') return;
  const hasRange = form.recurrencePattern !== 'custom';
  if (hasRange && !form.recurrenceUntil) {
    ctx.addIssue({ code: 'custom', path: ['recurrenceUntil'], message: validationMessage('pickSeriesEnd'), });
  } else if (hasRange && form.recurrenceUntil && dayjs(form.recurrenceUntil).isBefore(form.start, 'day')) {
    ctx.addIssue({ code: 'custom', path: ['recurrenceUntil'], message: validationMessage('seriesEndBeforeStart'), });
  }
  const usesWeekdays = form.recurrencePattern === 'weekly' || form.recurrencePattern === 'biweekly';
  if (usesWeekdays && form.recurrenceWeekdays.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['recurrenceWeekdays'], message: validationMessage('pickWeekday'), });
    return;
  }
  // on the field that changes the count: the dates for `custom` (no field to light up, the submit names it), else Until
  const count = buildSeriesDates(toSeriesRule(form)).length;
  if (!hasRange && count < 2) {
    ctx.addIssue({ code: 'custom', path: ['recurrenceDates'], message: validationMessage('addMoreDates'), });
  } else if (hasRange && form.recurrenceUntil && count > MAX_SERIES_LESSONS) {
    ctx.addIssue({ code: 'custom', path: ['recurrenceUntil'], message: validationMessage('seriesTooLong', { count: MAX_SERIES_LESSONS, }), });
  } else if (hasRange && form.recurrenceUntil && count < 2) {
    ctx.addIssue({ code: 'custom', path: ['recurrenceUntil'], message: validationMessage('seriesTooShort'), });
  }
});

export type TLessonForm = z.infer<ReturnType<typeof createLessonSchema>>;

export const toSeriesRule = (form: Pick<TLessonForm,
  'start' | 'recurrencePattern' | 'recurrenceUntil' | 'recurrenceWeekdays' | 'recurrenceDates'>) => ({
  start: form.start,
  pattern: form.recurrencePattern,
  until: form.recurrenceUntil,
  weekdays: form.recurrenceWeekdays.map(Number),
  customDates: form.recurrenceDates,
});
