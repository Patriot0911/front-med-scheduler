'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useMemo } from 'react';
import { LuLayers } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { buildSeriesDates } from '@/lib/lesson-recurrence';
import { useForm, useWatch, type FieldErrors } from 'react-hook-form';
import toast from 'react-hot-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useTeachersDictionaryQuery from '@/hooks/queries/dictionaries/useTeachersDictionaryQuery';
import useStudentGroupsDictionaryQuery from '@/hooks/queries/dictionaries/useStudentGroupsDictionaryQuery';
import useSemestersDictionaryQuery from '@/hooks/queries/dictionaries/useSemestersDictionaryQuery';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import useLessonGroupsDictionaryQuery from '@/hooks/queries/dictionaries/useLessonGroupsDictionaryQuery';
import useLessonTypesDictionaryQuery from '@/hooks/queries/dictionaries/useLessonTypesDictionaryQuery';
import useDisciplinesDictionaryQuery from '@/hooks/queries/dictionaries/useDisciplinesDictionaryQuery';
import useUsableDisciplinesQuery from '@/hooks/queries/disciplines/useUsableDisciplinesQuery';
import useMyLessonGroupsQuery from '@/hooks/queries/lessons/useMyLessonGroupsQuery';
import useCreateLessonMutation from '@/hooks/mutations/lessons/useCreateLessonMutation';
import useCreateLessonSeriesMutation from '@/hooks/mutations/lessons/useCreateLessonSeriesMutation';
import useAddLessonsToGroupMutation from '@/hooks/mutations/lessons/useAddLessonsToGroupMutation';
import useEditLessonMutation from '@/hooks/mutations/lessons/useEditLessonMutation';
import { LessonVisibility, type ICreateLessonPayload, type ICreateLessonSeriesPayload, type IEditLessonPayload, type ILesson } from '@/interfaces/lessons/lesson';
import { getLessonStart, nextHourLessonDraft } from '@/lib/lessons-calendar';
import { findSemesterByDay, isDayInSemester, sortSemesters, toScheduleDay } from '@/lib/semesters';
import { formatDisciplineLabel } from '@/lib/disciplines';
import type { ILessonFormProps } from '@/interfaces/lessons/modal';
import type { IDictionaryItem } from '@/interfaces/dictionaries/dictionary-items';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import FormInput from '@/components/ui/FormInput';
import FormDateTimeField from '@/components/ui/FormDateTimeField';
import FormSelect from '@/components/ui/FormSelect';
import FormMultiSelect from '@/components/ui/FormMultiSelect';
import FormTextarea from '@/components/ui/FormTextarea';
import { formErrorsTarget } from '@/lib/errors';
import RecurrenceSection from '../RecurrenceSection';
import { createLessonSchema, toSeriesRule, type TLessonForm } from './lesson.scheme';

import styles from './styles.module.scss';

const toOptions = (items: IDictionaryItem[] | undefined): ISelectOption[] =>
  (items ?? []).map(({ id, name, }) => ({ value: id, label: name, }));

// what every lesson gets, one or a series
const toLessonTemplate = (form: TLessonForm): ICreateLessonSeriesPayload['lesson'] => ({
  name: form.name.trim(),
  lessonTypeId: form.lessonTypeId,
  disciplineId: form.disciplineId || null,
  duration: Number(form.duration),
  teacherIds: form.teacherIds,
  studentGroupIds: form.studentGroupIds,
  semesterId: form.semesterId || null,
  departmentIds: form.departmentIds,
  visibility: form.visibility,
  ...(form.note.trim() ? { note: form.note.trim(), } : {}),
});

const toPayload = (form: TLessonForm): ICreateLessonPayload => ({
  ...toLessonTemplate(form),
  date: form.start.toISOString(),
});

const toSeriesPayload = (form: TLessonForm, dates: Date[]): ICreateLessonSeriesPayload => ({
  lessonGroup: { name: form.groupName.trim(), },
  lesson: toLessonTemplate(form),
  dates: dates.map((date) => date.toISOString()),
  semesterMode: form.semesterMode,
});

const SelectParts = ({ searchPlaceholder, }: { searchPlaceholder?: string }) => (
  <>
    <FormSelect.Selected<ISelectOption>>
      {(option) => option.label}
    </FormSelect.Selected>
    <FormSelect.Area>
      {searchPlaceholder && <FormSelect.Search placeholder={searchPlaceholder} />}
      <FormSelect.Option<ISelectOption>>
        {(option) => option.label}
      </FormSelect.Option>
    </FormSelect.Area>
  </>
);

// fields show no error text (they only turn red), so an invalid submit names the first problem
const FIELDS_ORDER: (keyof TLessonForm)[] = [
  'name', 'lessonTypeId', 'disciplineId', 'start', 'duration', 'teacherIds', 'studentGroupIds', 'semesterId', 'visibility', 'departmentIds', 'note',
  'groupName', 'existingGroupId', 'semesterMode', 'recurrencePattern', 'recurrenceUntil', 'recurrenceWeekdays', 'recurrenceDates',
];
const SERIES_WEEKS = 4;

const showFirstError = (errors: FieldErrors<TLessonForm>) => {
  const field = FIELDS_ORDER.find((key) => errors[key]?.message);
  if (field) toast.error(String(errors[field]?.message));
};

/** Every field of the lesson; the note may be cleared */
const toEditPayload = (form: TLessonForm): IEditLessonPayload => ({
  ...toLessonTemplate(form),
  note: form.note.trim(),
  lessonGroupId: form.lessonGroupId || null,
  date: form.start.toISOString(),
});

const toFormLesson = (lesson: ILesson) => ({
  name: lesson.name,
  lessonTypeId: lesson.lessonTypeId,
  disciplineId: lesson.disciplineId ?? '',
  start: getLessonStart(lesson).toDate(),
  duration: String(lesson.duration),
  teacherIds: lesson.teacherIds,
  studentGroupIds: lesson.studentGroupIds,
  semesterId: lesson.semesterId ?? '',
  departmentIds: lesson.departmentIds,
  visibility: lesson.visibility,
  note: lesson.note ?? '',
  lessonGroupId: lesson.lessonGroupId ?? '',
});

// mounted only while the modal is open, so every opening starts from the draft or the lesson
const LessonForm = ({ draft, lesson, isDepartmentLesson = false, source = 'my', onClose, }: ILessonFormProps) => {
  const { t, } = useTranslation(['lessons', 'common']);
  const visibilityOptions: ISelectOption[] = [
    { value: LessonVisibility.All, label: t('visibility.publicOption'), },
    { value: LessonVisibility.Involved, label: t('visibility.participantsOption'), },
  ];
  const { data: me, } = useMeQuery();
  const teacherId = me?.teacher?.id ?? '';
  const departmentId = me?.teacher?.departmentId ?? null;
  const isEdit = !!lesson;
  const isAdmin = source === 'admin';
  const isHead = !!me?.teacher?.headOfDepartmentId;
  // a teacher of the lesson stays one; the admin panel and a head editing a lesson they don't teach lock nobody
  const lockedTeacherIds = teacherId && !isAdmin && (!lesson || lesson.teacherIds.includes(teacherId)) ? [teacherId] : [];

  const { data: teachers, } = useTeachersDictionaryQuery();
  const { data: studentGroups, } = useStudentGroupsDictionaryQuery();
  const { data: semesterItems, } = useSemestersDictionaryQuery();
  const semesters = useMemo(() => sortSemesters(semesterItems ?? []), [semesterItems]);
  const { data: departments, } = useDepartmentsDictionaryQuery();
  const { data: lessonTypes, } = useLessonTypesDictionaryQuery();
  // editing: the lesson's type stays in the list even if the dictionary has not caught up yet
  const lessonTypeOptions = useMemo(() => {
    const items = lessonTypes ?? [];
    const current = lesson && !items.some(({ id, }) => id === lesson.lessonTypeId)
      ? [{ id: lesson.lessonTypeId, name: lesson.lessonTypeName, }]
      : [];
    return toOptions([...current, ...items]);
  }, [lessonTypes, lesson]);
  // the API checks only a new discipline, so the lesson's current one stays a valid choice
  const { data: usableDisciplines, } = useUsableDisciplinesQuery(!isAdmin);
  const { data: allDisciplines, } = useDisciplinesDictionaryQuery(isAdmin);
  const disciplineOptions = useMemo(() => {
    const items = ((isAdmin ? allDisciplines : usableDisciplines) ?? [])
      .map(({ id, name, departmentName, }) => ({ value: id, label: formatDisciplineLabel(name, departmentName), }));
    const current = lesson?.disciplineId && lesson.disciplineName && !items.some(({ value, }) => value === lesson.disciplineId)
      ? [{ value: lesson.disciplineId, label: formatDisciplineLabel(lesson.disciplineName, lesson.disciplineDepartmentName), }]
      : [];
    return [{ value: '', label: t('form.noDiscipline'), }, ...current, ...items];
  }, [isAdmin, allDisciplines, usableDisciplines, lesson, t]);
  // editing: the teacher's own groups (the admin panel: all of them), plus the lesson's current one so it shows
  const { data: myGroups, } = useMyLessonGroupsQuery(isEdit && !isAdmin);
  const { data: allGroups, } = useLessonGroupsDictionaryQuery(isEdit && isAdmin);
  const groupOptions = useMemo(() => {
    const groups = (isAdmin ? allGroups : myGroups) ?? [];
    const current = lesson?.lessonGroupId && lesson.lessonGroupName && !groups.some(({ id, }) => id === lesson.lessonGroupId)
      ? [{ id: lesson.lessonGroupId, name: lesson.lessonGroupName, }]
      : [];
    return [{ value: '', label: t('form.noLessonGroup'), }, ...toOptions([...current, ...groups])];
  }, [isAdmin, allGroups, myGroups, lesson, t]);

  const teacherDepartments = useMemo(
    () => new Map((teachers ?? []).map((teacher) => [teacher.id, teacher.departmentId])),
    [teachers],
  );
  const schema = useMemo(
    () => createLessonSchema({ teacherDepartments, keptDepartmentIds: lesson?.departmentIds, isAdmin, }),
    [teacherDepartments, lesson, isAdmin],
  );
  const teacherOptions = useMemo(
    () => (teachers ?? []).map(({ id, name, }) => ({ value: id, label: id === teacherId ? t('form.you', { name, }) : name, })),
    [teachers, teacherId, t],
  );
  const methods = useForm<TLessonForm>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      ...(lesson
        ? toFormLesson(lesson)
        : {
          name: '',
          lessonTypeId: '',
          disciplineId: '',
          start: (draft ?? nextHourLessonDraft()).start,
          duration: String((draft ?? nextHourLessonDraft()).duration),
          teacherIds: lockedTeacherIds,
          studentGroupIds: [],
          semesterId: '',
          departmentIds: isDepartmentLesson && departmentId ? [departmentId] : [],
          visibility: LessonVisibility.All,
          note: '',
        }),
      isRecurring: false,
      groupMode: 'new',
      groupName: '',
      existingGroupId: '',
      semesterMode: 'fixed',
      lessonGroupId: '',
      recurrencePattern: 'weekly',
      recurrenceUntil: null,
      recurrenceWeekdays: [],
      recurrenceDates: [],
    },
  });

  // departments of the selected teachers (the admin panel: all), plus the selected ones so an invalid choice stays visible with its error
  const [selectedTeacherIds, selectedDepartmentIds] = useWatch({ control: methods.control, name: ['teacherIds', 'departmentIds'], });
  const departmentOptions = useMemo(() => {
    if (isAdmin) return toOptions(departments);
    const ids = new Set([
      ...selectedTeacherIds.map((id) => teacherDepartments.get(id)).filter((id): id is string => !!id),
      ...selectedDepartmentIds,
    ]);
    return (departments ?? []).filter(({ id, }) => ids.has(id)).map(({ id, name, }) => ({ value: id, label: name, }));
  }, [isAdmin, selectedTeacherIds, selectedDepartmentIds, teacherDepartments, departments]);

  const [isRecurring, name, start, pattern, until, weekdays, customDates, semesterId] = useWatch({
    control: methods.control,
    name: [
      'isRecurring', 'name', 'start', 'recurrencePattern', 'recurrenceUntil', 'recurrenceWeekdays', 'recurrenceDates', 'semesterId',
    ],
  });

  const startDay = start ? toScheduleDay(start) : null;
  const semesterByDate = startDay ? findSemesterByDay(semesters, startDay) : null;
  const pickedSemester = semesters.find(({ id, }) => id === semesterId);
  const isOutsideSemester = !!pickedSemester && !!startDay && !isDayInSemester(startDay, pickedSemester);
  const semesterOptions = useMemo(() => [
    { value: '', label: t('form.noSemester'), },
    ...semesters.map(({ id, name: semesterName, }) => ({
      value: id,
      label: id === semesterByDate?.id ? t('form.semesterByDate', { name: semesterName, }) : semesterName,
    })),
  ], [semesters, semesterByDate, t]);

  // a new lesson takes the semester of its date and follows the date until the semester is picked by hand
  const semesterByDateId = semesterByDate?.id ?? '';
  useEffect(() => {
    if (!isEdit && !methods.getFieldState('semesterId').isDirty) {
      methods.resetField('semesterId', { defaultValue: semesterByDateId, });
    }
  }, [isEdit, semesterByDateId, methods]);

  // the group is named after the lesson until the teacher renames it
  useEffect(() => {
    if (isRecurring && !methods.getFieldState('groupName').isDirty) {
      methods.setValue('groupName', name.trim());
    }
  }, [isRecurring, name, methods]);
  const seriesDates = useMemo(() => isRecurring && start
    ? buildSeriesDates(toSeriesRule({
      start, recurrencePattern: pattern, recurrenceUntil: until, recurrenceWeekdays: weekdays, recurrenceDates: customDates,
    }))
    : [], [isRecurring, start, pattern, until, weekdays, customDates]);

  // a weekly series on the first lesson's weekday for a month, named after the lesson: a starting point to adjust
  const startSeries = () => {
    const { name: lessonName, start: first, } = methods.getValues();
    methods.setValue('isRecurring', true);
    methods.resetField('groupName', { defaultValue: lessonName.trim(), });
    methods.setValue('recurrenceWeekdays', [String((dayjs(first).day() + 6) % 7)]);
    methods.setValue('recurrenceUntil', dayjs(first).add(SERIES_WEEKS, 'week').toDate());
  };
  const stopSeries = () => {
    methods.setValue('isRecurring', false);
    methods.clearErrors(['groupName', 'existingGroupId', 'recurrencePattern', 'recurrenceUntil', 'recurrenceWeekdays', 'recurrenceDates']);
  };

  const serverErrors = formErrorsTarget({
    methods,
    fieldMap: { date: 'start', 'lessonGroup.name': 'groupName', },
    fieldLabels: {
      name: t('form.name'),
      lessonTypeId: t('form.lessonType'),
      disciplineId: t('form.discipline'),
      start: t('form.start'),
      duration: t('form.duration'),
      teacherIds: t('form.teachers'),
      studentGroupIds: t('form.studentGroups'),
      semesterId: t('form.semester'),
      visibility: t('form.visibility'),
      departmentIds: t('form.departments'),
      note: t('form.note'),
      lessonGroupId: t('form.lessonGroup'),
    },
  });
  const mutation = useCreateLessonMutation(source, onClose, serverErrors);
  const seriesMutation = useCreateLessonSeriesMutation(source, onClose, serverErrors);
  const addToGroupMutation = useAddLessonsToGroupMutation(source, onClose, serverErrors);
  const editMutation = useEditLessonMutation(source, onClose, serverErrors);
  const mutations = [mutation, seriesMutation, addToGroupMutation, editMutation];
  const isPending = mutations.some(({ isPending: pending, }) => pending);
  const isLocked = isPending || mutations.some(({ isSuccess, }) => isSuccess);

  // without a group: one lesson; a new group comes with its lessons; an existing one gets the lessons
  const submit = (form: TLessonForm) => {
    if (lesson) {
      editMutation.mutate({ lessonId: lesson.id, payload: toEditPayload(form), });
    } else if (!form.isRecurring) {
      mutation.mutate(toPayload(form));
    } else if (form.groupMode === 'new') {
      seriesMutation.mutate(toSeriesPayload(form, seriesDates));
    } else {
      addToGroupMutation.mutate({
        lessonGroupId: form.existingGroupId,
        payload: {
          lesson: toLessonTemplate(form),
          dates: seriesDates.map((date) => date.toISOString()),
          semesterMode: form.semesterMode,
        },
      });
    }
  };

  return (
    <Modal.FormBody
      methods={methods}
      onSubmit={methods.handleSubmit(submit, showFirstError)}
    >
      <Modal.Header
        title={isEdit ? t('form.editTitle') : t('form.createTitle')}
        description={!isEdit
          ? t(isAdmin ? 'form.createDescriptionAdmin' : 'form.createDescription')
          : lesson.lessonGroupName
            ? t('form.editDescriptionInGroup', { group: lesson.lessonGroupName, })
            : t('form.editDescription')}
      />
      <Modal.Content>
        <fieldset className={styles.fields} disabled={isLocked}>
          <div className={styles['name-row']}>
            <FormInput<TLessonForm>
              name={'name'}
              hideErrorMessage
              label={t('form.name')}
              placeholder={t('form.namePlaceholder')}
              required
            />
            <FormSelect<TLessonForm, ISelectOption>
              name={'lessonTypeId'}
              hideErrorMessage
              label={t('form.lessonType')}
              options={lessonTypeOptions}
              placeholder={t('form.lessonTypePlaceholder')}
              required
              searchable
            >
              <SelectParts searchPlaceholder={t('form.searchLessonType')} />
            </FormSelect>
          </div>

          <FormSelect<TLessonForm, ISelectOption>
            name={'disciplineId'}
            hideErrorMessage
            label={t('form.discipline')}
            options={disciplineOptions}
            placeholder={t('form.noDiscipline')}
            hint={isAdmin ? undefined : isHead ? t('form.disciplineHintHead') : t('form.disciplineHint')}
            searchable
          >
            <SelectParts searchPlaceholder={t('form.searchDiscipline')} />
          </FormSelect>

          <div className={styles.row}>
            <FormDateTimeField<TLessonForm> name={'start'} label={t('form.start')} withTime required hideErrorMessage />
            <FormInput<TLessonForm> name={'duration'} label={t('form.duration')} type={'number'} min={5} step={5} required hideErrorMessage />
          </div>

          <div className={styles.row}>
            <FormMultiSelect<TLessonForm, ISelectOption>
              name={'teacherIds'}
              hideErrorMessage
              label={t('form.teachers')}
              options={teacherOptions}
              lockedValues={lockedTeacherIds}
              placeholder={t('form.teachersPlaceholder')}
              searchPlaceholder={t('form.searchTeacher')}
              searchable
            />
            <FormMultiSelect<TLessonForm, ISelectOption>
              name={'studentGroupIds'}
              hideErrorMessage
              label={t('form.studentGroups')}
              options={toOptions(studentGroups)}
              placeholder={t('form.noGroups')}
              searchPlaceholder={t('form.searchGroup')}
              searchable
            />
          </div>

          <div className={styles.row}>
            <FormSelect<TLessonForm, ISelectOption>
              name={'semesterId'}
              hideErrorMessage
              label={t('form.semester')}
              options={semesterOptions}
              placeholder={t('form.noSemester')}
              hint={isOutsideSemester ? t('form.semesterOutside') : undefined}
            >
              <SelectParts />
            </FormSelect>
            <FormSelect<TLessonForm, ISelectOption>
              name={'visibility'}
              hideErrorMessage
              label={t('form.visibility')}
              options={visibilityOptions}
            >
              <SelectParts />
            </FormSelect>
          </div>

          <FormMultiSelect<TLessonForm, ISelectOption>
            name={'departmentIds'}
            hideErrorMessage
            label={t('form.departments')}
            options={departmentOptions}
            placeholder={departmentOptions.length ? t('form.noDepartments') : t('form.teachersNoDepartments')}
            searchPlaceholder={t('form.searchDepartment')}
            hint={t('form.departmentsHint')}
            searchable
          />

          <FormTextarea<TLessonForm>
            name={'note'}
            hideErrorMessage
            label={t('form.note')}
            placeholder={t('form.notePlaceholder')}
            rows={3}
            maxRows={8}
          />

          {isEdit && (
            <FormSelect<TLessonForm, ISelectOption>
              name={'lessonGroupId'}
              hideErrorMessage
              label={t('form.lessonGroup')}
              options={groupOptions}
              placeholder={t('form.noLessonGroup')}
              hint={isAdmin ? undefined : t('form.lessonGroupHint')}
              searchable
            >
              <SelectParts searchPlaceholder={t('form.searchGroup')} />
            </FormSelect>
          )}

          {!isEdit && (isRecurring
            ? <RecurrenceSection dates={seriesDates} semesters={semesters} isAdmin={isAdmin} onRemove={stopSeries} />
            : (
              <Button variant={'secondary'} leftIcon={<LuLayers />} onClick={startSeries} className={styles['series-button']}>
                {t('form.addToGroup')}
              </Button>
            ))}
        </fieldset>
      </Modal.Content>
      <Modal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose} disabled={isPending}>
          {t('common:actions.cancel')}
        </Button>
        <Button type={'submit'} className={'flex-1'} variant={'primary'} isLoading={isPending} disabled={isLocked}>
          {isEdit
            ? t('common:actions.saveChanges')
            : isRecurring && seriesDates.length > 1 ? t('form.createLessons', { count: seriesDates.length, }) : t('form.createLesson')}
        </Button>
      </Modal.Footer>
    </Modal.FormBody>
  );
}

export default LessonForm;
