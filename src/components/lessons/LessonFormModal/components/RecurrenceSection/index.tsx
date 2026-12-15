'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useMemo } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { LuX } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { MAX_SERIES_LESSONS } from '@/lib/lesson-recurrence';
import useMyLessonGroupsQuery from '@/hooks/queries/lessons/useMyLessonGroupsQuery';
import useLessonGroupsDictionaryQuery from '@/hooks/queries/dictionaries/useLessonGroupsDictionaryQuery';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import type { ITabItem } from '@/interfaces/ui/tabs';
import type { IRecurrenceSectionProps, ISeriesSemesterGroup } from '@/interfaces/lessons/modal';
import type { ISemester } from '@/interfaces/dictionaries/semesters';
import type { TSemesterMode } from '@/interfaces/lessons/lesson';
import { findSemesterByDay, toScheduleDay } from '@/lib/semesters';
import { cn } from '@/lib/cn';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import MultiMonthCalendar from '@/components/ui/MultiMonthCalendar';
import FormInput from '@/components/ui/FormInput';
import FormSelect from '@/components/ui/FormSelect';
import FormCheckboxGroup from '@/components/ui/FormCheckboxGroup';
import FormDateTimeField from '@/components/ui/FormDateTimeField';
import type { TLessonForm } from '../LessonForm/lesson.scheme';

import styles from './styles.module.scss';

type TGroupMode = TLessonForm['groupMode'];

type TPattern = TLessonForm['recurrencePattern'];

const GROUP_MODES: TGroupMode[] = ['new', 'existing'];
const PATTERNS: TPattern[] = ['none', 'daily', 'weekly', 'biweekly', 'custom'];
const SEMESTER_MODES: TSemesterMode[] = ['none', 'fixed', 'by-date'];
const HINT_KEYS = {
  none: 'recurrence.hints.none',
  daily: 'recurrence.hints.range',
  weekly: 'recurrence.hints.range',
  biweekly: 'recurrence.hints.range',
  custom: 'recurrence.hints.custom',
} as const satisfies Record<TPattern, string>;

// '0' = Monday … '6' = Sunday, short names in the current dayjs locale
const getWeekdayOptions = (): ISelectOption[] => Array.from({ length: 7, }, (_, index) => ({
  value: String(index),
  label: dayjs().day((index + 1) % 7).format('ddd'),
}));

// dates in order, grouped by the semester each lesson gets in the chosen mode
const groupDatesBySemester = (
  dates: Date[], mode: TSemesterMode, semesters: ISemester[], semesterId: string,
): ISeriesSemesterGroup[] => {
  const fixed = semesters.find(({ id, }) => id === semesterId) ?? null;
  const groups = new Map<string, ISeriesSemesterGroup>();
  dates.forEach((date) => {
    const semester = mode === 'none' ? null : mode === 'fixed' ? fixed : findSemesterByDay(semesters, toScheduleDay(date));
    const key = semester?.id ?? '';
    const group = groups.get(key) ?? { semester, dates: [], };
    group.dates.push(date);
    groups.set(key, group);
  });
  return [...groups.values()];
};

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

/**
 * The lesson in a lesson group: a new one or one of the teacher's own, with the lesson repeated or not.
 * The dates come from the rule and are shown before creating.
 */
const RecurrenceSection = ({ dates, semesters, isAdmin = false, onRemove, }: IRecurrenceSectionProps) => {
  const { t, } = useTranslation('lessons');
  const { control, setValue, clearErrors, } = useFormContext<TLessonForm>();
  const [start, pattern, customDates, semesterMode, semesterId] = useWatch({
    control,
    name: ['start', 'recurrencePattern', 'recurrenceDates', 'semesterMode', 'semesterId'],
  });
  const { field: groupMode, } = useController({ control, name: 'groupMode', });
  const isPickingGroup = groupMode.value === 'existing';
  const myGroupsQuery = useMyLessonGroupsQuery(isPickingGroup && !isAdmin);
  const allGroupsQuery = useLessonGroupsDictionaryQuery(isPickingGroup && isAdmin);
  const { data: groups, isLoading: isLoadingGroups, } = isAdmin ? allGroupsQuery : myGroupsQuery;
  const groupOptions = (groups ?? []).map(({ id, name, }) => ({ value: id, label: name, }));

  // fields of the previous choice may be hidden now: their errors would show up again later out of context
  useEffect(() => {
    clearErrors(['recurrencePattern', 'recurrenceUntil', 'recurrenceWeekdays', 'recurrenceDates']);
  }, [pattern, clearErrors]);
  useEffect(() => {
    clearErrors(['groupName', 'existingGroupId']);
  }, [groupMode.value, clearErrors]);

  const isTooMany = dates.length > MAX_SERIES_LESSONS;
  const isCustom = pattern === 'custom';
  const hasRange = pattern === 'daily' || pattern === 'weekly' || pattern === 'biweekly';
  const includesFirst = dates.some((date) => dayjs(date).isSame(start, 'day'));
  const semesterGroups = useMemo(
    () => isTooMany ? [] : groupDatesBySemester(dates, semesterMode, semesters, semesterId),
    [isTooMany, dates, semesterMode, semesters, semesterId],
  );

  // custom dates: a click adds or removes a day; the first lesson stays
  const toggleCustomDate = (day: Date) => {
    if (dayjs(day).isSame(start, 'day')) return;
    const isPicked = customDates.some((picked) => dayjs(picked).isSame(day, 'day'));
    setValue(
      'recurrenceDates',
      isPicked ? customDates.filter((picked) => !dayjs(picked).isSame(day, 'day')) : [...customDates, day],
      { shouldValidate: true, },
    );
  };

  return (
    <section className={styles.section} aria-labelledby={'recurrence-title'}>
      <div className={styles.header}>
        <div>
          <h3 id={'recurrence-title'} className={styles.title}>{t('recurrence.title')}</h3>
          <p className={styles.description}>
            {t('recurrence.description')}
          </p>
        </div>
        <Button variant={'ghost'} leftIcon={<LuX />} onClick={onRemove}>
          {t('recurrence.remove')}
        </Button>
      </div>

      <Tabs<TGroupMode>
        items={GROUP_MODES.map((key): ITabItem<TGroupMode> => ({ key, data: key, label: t(`recurrence.modes.${key}`), }))}
        value={groupMode.value}
        onChange={groupMode.onChange}
        variant={'tiles'}
        className={styles.modes}
      />

      {groupMode.value === 'new'
        ? (
          <FormInput<TLessonForm>
            name={'groupName'}
            label={t('recurrence.groupName')}
            placeholder={t('recurrence.groupNamePlaceholder')}
            required
            hideErrorMessage
          />
        )
        : (
          <FormSelect<TLessonForm, ISelectOption>
            name={'existingGroupId'}
            label={t('recurrence.group')}
            options={groupOptions}
            placeholder={isLoadingGroups || groupOptions.length
              ? t(isAdmin ? 'recurrence.pickAnyGroup' : 'recurrence.pickGroup')
              : t(isAdmin ? 'recurrence.noGroups' : 'recurrence.noOwnGroups')}
            hint={isAdmin ? undefined : t('recurrence.groupHint')}
            searchable
            required
            hideErrorMessage
          >
            <SelectParts searchPlaceholder={t('recurrence.searchGroup')} />
          </FormSelect>
        )}

      <div className={styles.row}>
        <FormSelect<TLessonForm, ISelectOption>
          name={'recurrencePattern'}
          label={t('recurrence.repeats')}
          options={PATTERNS.map((value) => ({ value, label: t(`recurrence.patterns.${value}`), }))}
          hideErrorMessage
        >
          <SelectParts />
        </FormSelect>
        {hasRange && (
          <FormDateTimeField<TLessonForm>
            name={'recurrenceUntil'}
            label={t('recurrence.until')}
            placeholder={t('recurrence.untilPlaceholder')}
            required
            hideErrorMessage
          />
        )}
      </div>

      <FormSelect<TLessonForm, ISelectOption>
        name={'semesterMode'}
        label={t('recurrence.semesterMode')}
        options={SEMESTER_MODES.map((value) => ({ value, label: t(`recurrence.semesterModes.${value}`), }))}
        hint={t(`recurrence.semesterModeHints.${semesterMode}`)}
        hideErrorMessage
      >
        <SelectParts />
      </FormSelect>

      {(pattern === 'weekly' || pattern === 'biweekly') && (
        <FormCheckboxGroup<TLessonForm>
          name={'recurrenceWeekdays'}
          label={t('recurrence.on')}
          options={getWeekdayOptions()}
          required
        />
      )}

      <div className={styles.preview}>
        <div className={styles['preview-header']}>
          <span className={styles['preview-title']}>
            {isTooMany
              ? t('recurrence.tooMany', { count: MAX_SERIES_LESSONS, })
              : t('count', { count: dates.length, })}
          </span>
          {!isTooMany && dates.length > 1 && (
            <span className={styles['preview-range']}>
              {dayjs(dates[0]).format('DD MMM')} – {dayjs(dates[dates.length - 1]).format('DD MMM YYYY')}
            </span>
          )}
        </div>
        <span className={styles['preview-hint']}>{t(HINT_KEYS[pattern])}</span>
        <MultiMonthCalendar
          key={dayjs(start).format('YYYY-MM')}
          selected={isTooMany ? [] : dates}
          lockedDates={includesFirst ? [start] : []}
          minDate={start}
          initialMonth={start}
          onToggle={isCustom ? toggleCustomDate : undefined}
        />
        {semesterGroups.length > 0 && (
          <ul className={styles.semesters} aria-label={t('recurrence.semestersPreview')}>
            {semesterGroups.map(({ semester, dates: groupDates, }) => (
              <li
                key={semester?.id ?? ''}
                className={cn(styles.semester, !semester && semesterMode !== 'none' && styles['semester--missing'])}
              >
                <span className={styles['semester-name']}>
                  {semester?.name ?? t('recurrence.withoutSemester')}
                  {' · '}
                  {t('count', { count: groupDates.length, })}
                </span>
                <span className={styles['semester-dates']}>
                  {groupDates.map((date) => dayjs(date).format('DD.MM')).join(', ')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default RecurrenceSection;
