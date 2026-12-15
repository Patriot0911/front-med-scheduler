'use client';

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext, useWatch } from 'react-hook-form';
import dayjs from '@/lib/dayjs';
import { clipRangeBySemesters, formatSemesterDay, getScheduleToday, shiftDay } from '@/lib/semesters';
import type { ISemesterRangeFieldProps } from '@/interfaces/dictionaries/semester-modals';
import type { TSemesterForm } from '@/components/dictionaries/forms/SemesterFormModal/semester.scheme';
import MultiMonthCalendar from '@/components/ui/MultiMonthCalendar';

import styles from './styles.module.scss';

const DAY_FORMAT = 'YYYY-MM-DD';

const toDates = (dateFrom: string, dateTo: string): Date[] => {
  const dates: Date[] = [];
  for (let day = dateFrom; day <= dateTo; day = shiftDay(day, 1)) dates.push(dayjs(day).toDate());
  return dates;
};

/** The period is picked by two clicks: the first day, then the last one; the range stops before other semesters */
const SemesterRangeField = ({ otherSemesters, initialDay, }: ISemesterRangeFieldProps) => {
  const { t, } = useTranslation('dictionaries');
  const { control, setValue, clearErrors, formState: { errors, }, } = useFormContext<TSemesterForm>();
  const [dateFrom, dateTo] = useWatch({ control, name: ['dateFrom', 'dateTo'], });
  const [anchor, setAnchor] = useState<string | null>(null);
  const [initialMonth] = useState(() => dayjs(initialDay || getScheduleToday()).toDate());

  const selected = useMemo(
    () => (dateFrom ? toDates(dateFrom, dateTo || dateFrom) : []),
    [dateFrom, dateTo],
  );
  const takenDates = useMemo(
    () => otherSemesters.flatMap((semester) => toDates(semester.dateFrom, semester.dateTo)),
    [otherSemesters],
  );

  const pickDay = (date: Date) => {
    const day = dayjs(date).format(DAY_FORMAT);
    const options = { shouldDirty: true, shouldTouch: true, };
    if (!anchor) {
      setAnchor(day);
      clearErrors(['dateFrom', 'dateTo']);
      setValue('dateFrom', day, options);
      setValue('dateTo', '', options);
      return;
    }
    const period = clipRangeBySemesters(anchor, day, otherSemesters);
    setAnchor(null);
    setValue('dateFrom', period.dateFrom, { ...options, shouldValidate: true, });
    setValue('dateTo', period.dateTo, { ...options, shouldValidate: true, });
  };

  const error = errors.dateFrom?.message ?? errors.dateTo?.message;
  const status = anchor
    ? t('semesters.form.pickEnd', { dateFrom: formatSemesterDay(anchor), })
    : dateFrom && dateTo
      ? t('semesters.form.picked', { dateFrom: formatSemesterDay(dateFrom), dateTo: formatSemesterDay(dateTo), })
      : t('semesters.form.pickStart');

  return (
    <div className={styles.field}>
      <span className={styles.label}>
        {t('semesters.form.period')} *
      </span>
      <p className={styles.hint}>{t('semesters.form.periodHint')}</p>
      <MultiMonthCalendar
        selected={selected}
        onToggle={pickDay}
        disabledDates={takenDates}
        initialMonth={initialMonth}
      />
      <p className={styles.status} aria-live={'polite'}>{status}</p>
      {error && <p className={styles.error} role={'alert'}>{error}</p>}
    </div>
  );
};

export default SemesterRangeField;
