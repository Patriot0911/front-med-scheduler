'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import type { IDictionaryFiltersProps } from '@/interfaces/dictionaries/tables';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import MultiSelect from '@/components/ui/MultiSelect';

import styles from './styles.module.scss';

const DisciplinesFilters = ({ value, onChange, }: IDictionaryFiltersProps) => {
  const { t, } = useTranslation('dictionaries');
  const { data: departments, } = useDepartmentsDictionaryQuery();
  const options = useMemo(
    (): ISelectOption[] => (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [departments],
  );

  return (
    <MultiSelect
      className={styles.filter}
      options={options}
      value={value.departmentIds ?? []}
      onChange={(departmentIds) => onChange({ ...value, departmentIds, })}
      placeholder={t('disciplines.filters.departmentIds.placeholder')}
      searchPlaceholder={t('disciplines.filters.departmentIds.search')}
      searchable
      hideErrorMessage
    />
  );
};

export default DisciplinesFilters;
