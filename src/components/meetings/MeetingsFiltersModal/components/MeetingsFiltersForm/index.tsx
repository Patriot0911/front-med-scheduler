'use client';

import { useTranslation } from 'react-i18next';
import { useId, useMemo, useState } from 'react';
import { LuX } from 'react-icons/lu';
import type { IMeetingsFilters } from '@/interfaces/meetings/meeting';
import type { IMeetingsFiltersFormProps } from '@/interfaces/meetings/components';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import { countMeetingsFilters, EMPTY_MEETINGS_FILTERS, isSameMeetingsFilters } from '@/lib/meetings';
import SideModal from '@/components/ui/SideModal';
import Button from '@/components/ui/Button';
import DateTimeField from '@/components/ui/DateTimeField';
import MultiSelect from '@/components/ui/MultiSelect';

import styles from './styles.module.scss';

// mounted only while the modal is open, so every opening starts from the applied filters
const MeetingsFiltersForm = ({ filters, onApply, onClose, }: IMeetingsFiltersFormProps) => {
  const { t, } = useTranslation(['meetings', 'common']);
  const [draft, setDraft] = useState<IMeetingsFilters>(filters);
  const draftCount = countMeetingsFilters(draft);
  const periodId = useId();
  const update = (patch: Partial<IMeetingsFilters>) => setDraft((prev) => ({ ...prev, ...patch, }));

  const { data: departments, } = useDepartmentsDictionaryQuery();
  const departmentOptions = useMemo(
    (): ISelectOption[] => (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [departments],
  );

  return (
    <SideModal.FormBody
      onSubmit={(e) => {
        e.preventDefault();
        onApply(draft);
        onClose();
      }}
    >
      <SideModal.Header
        title={t('filters.title')}
        description={t('filters.description')}
      />
      <SideModal.Content className={'fields-compact'}>
        <div className={styles.summary}>
          <span>{draftCount > 0 ? t('filters.selected', { count: draftCount, }) : t('filters.none')}</span>
          <Button
            variant={'ghost'}
            disabled={draftCount === 0}
            onClick={() => setDraft(EMPTY_MEETINGS_FILTERS)}
          >
            {t('filters.clearAll')}
          </Button>
        </div>
        <div className={styles.fields}>
          <div role={'group'} aria-labelledby={periodId} className={styles.period}>
            <div className={styles['period-header']}>
              <span id={periodId} className={styles['period-title']}>{t('filters.period')}</span>
              {(draft.dateFrom || draft.dateTo) && (
                <Button variant={'ghost'} leftIcon={<LuX />} onClick={() => update({ dateFrom: null, dateTo: null, })}>
                  {t('admin.resetDates')}
                </Button>
              )}
            </div>
            <div className={styles.dates}>
              <DateTimeField
                name={'meetings-date-from'}
                label={t('admin.dateFrom')}
                value={draft.dateFrom}
                onChange={(dateFrom) => update({ dateFrom, })}
                hideErrorMessage
              />
              <DateTimeField
                name={'meetings-date-to'}
                label={t('admin.dateTo')}
                value={draft.dateTo}
                onChange={(dateTo) => update({ dateTo, })}
                hideErrorMessage
              />
            </div>
          </div>
          <MultiSelect
            label={t('filters.department')}
            options={departmentOptions}
            value={draft.departmentIds}
            onChange={(departmentIds) => update({ departmentIds, })}
            placeholder={t('admin.departmentsPlaceholder')}
            searchPlaceholder={t('admin.searchDepartment')}
            searchable
            hideErrorMessage
          />
        </div>
      </SideModal.Content>
      <SideModal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose}>
          {t('common:actions.cancel')}
        </Button>
        <Button
          type={'submit'}
          className={'flex-1'}
          variant={'primary'}
          disabled={isSameMeetingsFilters(draft, filters)}
        >
          {t('filters.apply')}
        </Button>
      </SideModal.Footer>
    </SideModal.FormBody>
  );
};

export default MeetingsFiltersForm;
