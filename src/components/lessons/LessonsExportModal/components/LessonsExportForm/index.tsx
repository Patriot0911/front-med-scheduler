'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from '@/lib/dayjs';
import useLocale from '@/i18n/client/useLocale';
import {
  DEFAULT_EXPORT_COLUMNS,
  EXPORT_COLUMNS,
  EXPORT_PERIOD_PRESETS,
  EXPORT_MAX_LESSONS,
} from '@/configs/lessons-export.config';
import useLessonsCountQuery from '@/hooks/queries/lessons/useLessonsCountQuery';
import useExportLessonsMutation from '@/hooks/mutations/lessons/useExportLessonsMutation';
import { getErrorMessage } from '@/lib/errors';
import { countActiveFilters, toLessonsParams } from '@/lib/lessons-filters';
import { getBrowserTimeZone, isExportPeriodTooLong, isSameExportPeriod, toExportPeriod } from '@/lib/lessons-export';
import type { IExportPeriod, ILessonsExportFormProps } from '@/interfaces/lessons/export';
import SideModal from '@/components/ui/SideModal';
import Button from '@/components/ui/Button';
import FormDateTimeField from '@/components/ui/FormDateTimeField';
import FormCheckboxGroup from '@/components/ui/FormCheckboxGroup';
import { formErrorsTarget } from '@/lib/errors';
import { lessonsExportSchema, type TLessonsExportForm } from './lessons-export.scheme';

import styles from './styles.module.scss';

const isValidPeriod = (from: Date | undefined, to: Date | undefined): from is Date =>
  !!from && !!to && !dayjs(to).isBefore(from, 'day') && !isExportPeriodTooLong(from, to);

// mounted only while the modal is open, so every opening starts from the page's period and filters
const LessonsExportForm = ({
  view,
  kinds,
  filterKeys,
  filters,
  search,
  visiblePeriod,
  onClose,
}: ILessonsExportFormProps) => {
  const { t, } = useTranslation(['export', 'common']);
  const { locale, } = useLocale();
  const presets = EXPORT_PERIOD_PRESETS
    .map(({ key, getPeriod, }) => ({ key, period: getPeriod(visiblePeriod), }))
    .filter((preset): preset is { key: typeof preset.key; period: IExportPeriod } => !!preset.period);
  const initialPeriod = presets.find(({ key, }) => key === 'visibleRange')?.period ?? presets[0].period;

  const methods = useForm<TLessonsExportForm>({
    resolver: zodResolver(lessonsExportSchema),
    mode: 'onTouched',
    defaultValues: {
      dateFrom: initialPeriod.from,
      dateTo: initialPeriod.to,
      columns: DEFAULT_EXPORT_COLUMNS,
    },
  });
  const [dateFrom, dateTo] = useWatch({ control: methods.control, name: ['dateFrom', 'dateTo'], });

  const filtersCount = countActiveFilters(filters, filterKeys);
  const lessonsParams = useMemo(() => toLessonsParams(filters, search), [filters, search]);
  const hasValidPeriod = isValidPeriod(dateFrom, dateTo);
  const countParams = useMemo(
    () => (hasValidPeriod ? { ...lessonsParams, ...toExportPeriod(dateFrom, dateTo), } : lessonsParams),
    [hasValidPeriod, lessonsParams, dateFrom, dateTo],
  );
  const { data: lessonsCount, error: countError, isFetching: isCounting, } = useLessonsCountQuery(view, countParams, hasValidPeriod);
  const isTooMany = hasValidPeriod && lessonsCount !== undefined && lessonsCount > EXPORT_MAX_LESSONS;

  const mutation = useExportLessonsMutation(view, formErrorsTarget({ methods, }));

  const applyPeriod = ({ from, to, }: IExportPeriod) => {
    methods.setValue('dateFrom', from, { shouldDirty: true, shouldValidate: true, });
    methods.setValue('dateTo', to, { shouldDirty: true, shouldValidate: true, });
  };

  const submit = (form: TLessonsExportForm) => {
    mutation.mutate({
      kind: kinds[0],
      params: {
        ...lessonsParams,
        ...toExportPeriod(form.dateFrom, form.dateTo),
        columns: EXPORT_COLUMNS.filter((column) => form.columns.includes(column)),
        tz: getBrowserTimeZone(),
        locale,
      },
    }, { onSuccess: onClose, });
  };

  const renderEstimate = () => {
    if (!hasValidPeriod) return null;
    if (countError) {
      return <p className={styles.estimate}>{t('estimate.failed', { error: getErrorMessage(countError), })}</p>;
    }
    if (lessonsCount === undefined || (isCounting && !isTooMany)) {
      return <p className={styles.estimate}>{t('estimate.counting')}</p>;
    }
    if (isTooMany) {
      return (
        <p className={styles.warning} role={'alert'}>
          {t('estimate.tooMany', { count: lessonsCount, max: EXPORT_MAX_LESSONS, })}
        </p>
      );
    }
    return <p className={styles.estimate}>{t('estimate.count', { count: lessonsCount, })}</p>;
  };

  return (
    <SideModal.FormBody methods={methods} onSubmit={methods.handleSubmit(submit)}>
      <SideModal.Header
        title={t('modal.title')}
        description={t(`modal.description.${view}`)}
      />
      <SideModal.Content className={'fields-compact'}>
        <div className={styles.scope}>
          <span>{filtersCount > 0 ? t('scope.filters', { count: filtersCount, }) : t(`scope.noFilters.${view}`)}</span>
          {search && <span>{t('scope.search', { search, })}</span>}
        </div>
        <section className={styles.section}>
          <h3 className={styles.title}>{t('period.title')}</h3>
          <div className={styles.presets}>
            {presets.map(({ key, period, }) => {
              const isActive = !!dateFrom && !!dateTo && isSameExportPeriod(period, { from: dateFrom, to: dateTo, });
              return (
                <Button
                  key={key}
                  variant={isActive ? 'primary' : 'secondary'}
                  aria-pressed={isActive}
                  disabled={mutation.isPending}
                  onClick={() => applyPeriod(period)}
                >
                  {t(`periodPresets.${key}`)}
                </Button>
              );
            })}
          </div>
          <div className={styles.dates}>
            <FormDateTimeField<TLessonsExportForm>
              name={'dateFrom'}
              label={t('period.from')}
              required
              disabled={mutation.isPending}
            />
            <FormDateTimeField<TLessonsExportForm>
              name={'dateTo'}
              label={t('period.to')}
              required
              disabled={mutation.isPending}
            />
          </div>
          {renderEstimate()}
        </section>
        <FormCheckboxGroup<TLessonsExportForm>
          name={'columns'}
          label={t('columns.label')}
          hint={t('columns.hint')}
          options={EXPORT_COLUMNS.map((column) => ({ value: column, label: t(`columns.${column}`), }))}
          required
          disabled={mutation.isPending}
        />
      </SideModal.Content>
      <SideModal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose}>
          {t('common:actions.close')}
        </Button>
        <Button
          type={'submit'}
          className={'flex-1'}
          isLoading={mutation.isPending}
          disabled={isTooMany || !methods.formState.isValid}
        >
          {t('form.submit')}
        </Button>
      </SideModal.Footer>
    </SideModal.FormBody>
  );
};

export default LessonsExportForm;
