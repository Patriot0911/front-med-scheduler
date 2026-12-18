'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import type { IMaterialsFilters, TMaterialsFilterKey } from '@/interfaces/materials/material';
import type { IMaterialsFiltersFormProps } from '@/interfaces/materials/components';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import useDisciplinesDictionaryQuery from '@/hooks/queries/dictionaries/useDisciplinesDictionaryQuery';
import useTeachersDictionaryQuery from '@/hooks/queries/dictionaries/useTeachersDictionaryQuery';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { countMaterialsFilters, EMPTY_MATERIALS_FILTERS, isSameMaterialsFilters } from '@/lib/materials';
import SideModal from '@/components/ui/SideModal';
import Button from '@/components/ui/Button';
import MultiSelect from '@/components/ui/MultiSelect';
import Switch from '@/components/ui/Switch';

import styles from './styles.module.scss';

// mounted only while the modal is open, so every opening starts from the applied filters
const MaterialsFiltersForm = ({ filterKeys, filters, onApply, onClose, }: IMaterialsFiltersFormProps) => {
  const { t, } = useTranslation(['materials', 'common']);
  const [draft, setDraft] = useState<IMaterialsFilters>(filters);
  const draftCount = countMaterialsFilters(draft, filterKeys);
  const has = (key: TMaterialsFilterKey) => filterKeys.includes(key);
  const update = (patch: Partial<IMaterialsFilters>) => setDraft((prev) => ({ ...prev, ...patch, }));

  const { data: teachers, } = useTeachersDictionaryQuery(has('authorIds'));
  const { data: departments, } = useDepartmentsDictionaryQuery(has('departmentIds'));
  const { data: disciplines, } = useDisciplinesDictionaryQuery(has('disciplineIds'));
  const authorOptions = useMemo(
    (): ISelectOption[] => (teachers ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [teachers],
  );
  const departmentOptions = useMemo(
    (): ISelectOption[] => (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [departments],
  );
  const disciplineOptions = useMemo(
    (): ISelectOption[] => (disciplines ?? []).map(({ name, departmentName, id, }) => ({
      value: id,
      label: formatDisciplineLabel(name, departmentName),
    })),
    [disciplines],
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
            onClick={() => setDraft(EMPTY_MATERIALS_FILTERS)}
          >
            {t('filters.clearAll')}
          </Button>
        </div>
        <div className={styles.fields}>
          {has('authorIds') && (
            <MultiSelect
              label={t('filters.author')}
              options={authorOptions}
              value={draft.authorIds}
              onChange={(authorIds) => update({ authorIds, })}
              placeholder={t('admin.authors')}
              searchPlaceholder={t('admin.searchAuthor')}
              searchable
              hideErrorMessage
            />
          )}
          {has('departmentIds') && (
            <MultiSelect
              label={t('filters.department')}
              options={departmentOptions}
              value={draft.departmentIds}
              onChange={(departmentIds) => update({ departmentIds, })}
              placeholder={t('admin.departments')}
              searchPlaceholder={t('admin.searchDepartment')}
              searchable
              hideErrorMessage
            />
          )}
          {has('disciplineIds') && (
            <MultiSelect
              label={t('filters.discipline')}
              options={disciplineOptions}
              value={draft.disciplineIds}
              onChange={(disciplineIds) => update({ disciplineIds, })}
              placeholder={t('filters.disciplines')}
              searchPlaceholder={t('filters.searchDiscipline')}
              searchable
              hideErrorMessage
            />
          )}
          {has('withoutAuthor') && (
            <Switch
              checked={draft.withoutAuthor}
              onChange={(withoutAuthor) => update({ withoutAuthor, })}
              label={t('admin.withoutAuthor')}
            />
          )}
          {has('unlinked') && (
            <Switch
              checked={draft.unlinked}
              onChange={(unlinked) => update({ unlinked, })}
              label={t('filters.unlinked')}
              hint={t('filters.unlinkedHint')}
            />
          )}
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
          disabled={isSameMaterialsFilters(draft, filters, filterKeys)}
        >
          {t('filters.apply')}
        </Button>
      </SideModal.Footer>
    </SideModal.FormBody>
  );
};

export default MaterialsFiltersForm;
