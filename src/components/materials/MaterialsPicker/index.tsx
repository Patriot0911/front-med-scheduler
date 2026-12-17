'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { LuLink } from 'react-icons/lu';
import type { IMaterialsPickerProps } from '@/interfaces/materials/components';
import type { IMaterialsParams } from '@/interfaces/materials/material';
import useMaterialsQuery from '@/hooks/queries/materials/useMaterialsQuery';
import useAdminMaterialsQuery from '@/hooks/queries/materials/useAdminMaterialsQuery';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { getErrorMessage } from '@/lib/errors';
import { MATERIALS_PAGE_SIZE } from '@/lib/materials';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';
import Pagination from '@/components/ui/Pagination';
import MaterialItem from '../MaterialItem';
import MaterialsToolbar from '../MaterialsToolbar';

import styles from './styles.module.scss';

/** The library to pick from: a search, a page of materials and an action per material */
const MaterialsPicker = ({ source, notLinkedTo, renderAction, }: IMaterialsPickerProps) => {
  const { t, } = useTranslation('materials');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());

  const params = useMemo((): Omit<IMaterialsParams, 'page'> => ({
    pageSize: MATERIALS_PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
    ...(notLinkedTo ? { notLinkedToType: notLinkedTo.type, notLinkedToId: notLinkedTo.targetId, } : {}),
  }), [debouncedSearch, notLinkedTo]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(params);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  const teacherQuery = useMaterialsQuery({ ...params, page, }, source === 'teacher');
  const adminQuery = useAdminMaterialsQuery({ pageSize: MATERIALS_PAGE_SIZE, page, ...(debouncedSearch ? { search: debouncedSearch, } : {}), }, source === 'admin');
  const { data, isLoading, isFetching, error, } = source === 'admin' ? adminQuery : teacherQuery;

  const renderBody = () => {
    if (isLoading) return <Loading />;
    if (error && !data) return <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>;
    if (!data?.items.length) {
      return (
        <EmptyState
          icon={<LuLink />}
          title={debouncedSearch ? t('nothingFoundFor', { search: debouncedSearch, }) : t('picker.emptyTitle')}
          description={debouncedSearch ? undefined : t('picker.emptyDescription')}
        />
      );
    }
    return (
      <ul className={styles.list}>
        {data.items.map((item) => <MaterialItem key={item.id} item={item} actions={renderAction(item)} />)}
      </ul>
    );
  };

  return (
    <div className={styles.picker}>
      <MaterialsToolbar search={search} onSearchChange={setSearch} />
      {renderBody()}
      {!!data && data.meta.count > MATERIALS_PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={MATERIALS_PAGE_SIZE}
          total={data.meta.count}
          onChange={(next) => setPageState({ key: paramsKey, page: next, })}
          disabled={isFetching}
        />
      )}
    </div>
  );
};

export default MaterialsPicker;
