'use client';

import { useTranslation } from 'react-i18next';
import { useCallback, useMemo, useState } from 'react';
import { LuLibrary } from 'react-icons/lu';
import type { IMaterial, IMaterialsFilters, IMaterialsParams, TMaterialsScope } from '@/interfaces/materials/material';
import type { ITabItem } from '@/interfaces/ui/tabs';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useMaterialsQuery from '@/hooks/queries/materials/useMaterialsQuery';
import useDeleteMaterialMutation from '@/hooks/mutations/materials/useDeleteMaterialMutation';
import useUnlinkMaterialMutation from '@/hooks/mutations/materials/useUnlinkMaterialMutation';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { getErrorMessage } from '@/lib/errors';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import {
  countMaterialsFilters,
  EMPTY_MATERIALS_FILTERS,
  MATERIALS_FILTER_KEYS,
  MATERIALS_PAGE_SIZE,
  toMaterialsFilterParams,
} from '@/lib/materials';
import Loading from '@/components/ui/Loading';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import Tabs from '@/components/ui/Tabs';
import ConfirmModal from '@/components/modals/ConfirmModal';
import MaterialFormModal from '../MaterialFormModal';
import MaterialItem from '../MaterialItem';
import MaterialLinkModal from '../MaterialLinkModal';
import MaterialsFiltersModal from '../MaterialsFiltersModal';
import MaterialsToolbar from '../MaterialsToolbar';

import styles from './styles.module.scss';

type TMaterialState = { isOpen: boolean; item: IMaterial | null };

const CLOSED: TMaterialState = { isOpen: false, item: null, };

const FILTER_KEYS = MATERIALS_FILTER_KEYS.teacher;

/** The teacher's library: every material visible to me, with its links */
const MaterialsSection = () => {
  const { t, } = useTranslation('materials');
  const { data: user, } = useMeQuery();
  const isTeacher = !!user?.teacher;

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [scope, setScope] = useState<TMaterialsScope>('all');
  const [filters, setFilters] = useState<IMaterialsFilters>(EMPTY_MATERIALS_FILTERS);
  const activeFiltersCount = countMaterialsFilters(filters, FILTER_KEYS);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const closeFilters = useCallback(() => setIsFiltersOpen(false), []);

  const params = useMemo((): Omit<IMaterialsParams, 'page'> => ({
    pageSize: MATERIALS_PAGE_SIZE,
    scope,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
    ...toMaterialsFilterParams(filters, FILTER_KEYS),
  }), [debouncedSearch, scope, filters]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(params);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  const { data, isLoading, isFetching, error, } = useMaterialsQuery({ ...params, page, }, isTeacher);

  // kept after closing so the modals keep their content during the exit animation
  const [form, setForm] = useState<TMaterialState>(CLOSED);
  const [toDelete, setToDelete] = useState<TMaterialState>(CLOSED);
  const [linking, setLinking] = useState<TMaterialState>(CLOSED);
  const closeDelete = () => setToDelete((prev) => ({ ...prev, isOpen: false, }));
  const deleteMutation = useDeleteMaterialMutation('teacher', closeDelete);
  const unlinkMutation = useUnlinkMaterialMutation('teacher');

  const linkingItem = data?.items.find(({ id, }) => id === linking.item?.id) ?? linking.item;

  const scopeTabs: ITabItem<TMaterialsScope>[] = [
    { key: 'all', data: 'all', label: t('scope.all'), },
    { key: 'own', data: 'own', label: t('scope.own'), },
  ];

  if (!user) {
    return <Loading />;
  }

  if (!isTeacher) {
    return <p className={styles.empty}>{t('noTeacher')}</p>;
  }

  const hasFilters = !!debouncedSearch || activeFiltersCount > 0 || scope === 'own';

  const renderBody = () => {
    if (isLoading) return <Loading />;
    if (error && !data) return <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>;
    if (!data?.items.length) {
      return (
        <EmptyState
          icon={<LuLibrary />}
          title={hasFilters ? t('nothingFound') : t('emptyTitle')}
          description={hasFilters ? t('nothingFoundHint') : t('emptyDescription')}
        />
      );
    }
    return (
      <ul className={styles.list}>
        {data.items.map((item) => (
          <MaterialItem
            key={item.id}
            item={item}
            showLinks
            onEdit={(material) => setForm({ isOpen: true, item: material, })}
            onDelete={(material) => {
              deleteMutation.reset();
              setToDelete({ isOpen: true, item: material, });
            }}
            onLink={(material) => setLinking({ isOpen: true, item: material, })}
            onUnlink={(material, target) => unlinkMutation.mutate({ materialId: material.id, target, })}
          />
        ))}
      </ul>
    );
  };

  return (
    <section className={styles.section}>
      <p className={styles.description}>{t('description')}</p>

      <MaterialsToolbar
        search={search}
        onSearchChange={setSearch}
        onCreate={() => setForm({ isOpen: true, item: null, })}
        onFiltersOpen={() => setIsFiltersOpen(true)}
        activeFiltersCount={activeFiltersCount}
      >
        <Tabs<TMaterialsScope> items={scopeTabs} value={scope} onChange={setScope} aria-label={t('scope.label')} />
      </MaterialsToolbar>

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

      <MaterialsFiltersModal
        isOpen={isFiltersOpen}
        onClose={closeFilters}
        filterKeys={FILTER_KEYS}
        filters={filters}
        onApply={setFilters}
      />

      <MaterialFormModal
        source={'teacher'}
        isOpen={form.isOpen}
        item={form.item}
        onClose={() => setForm((prev) => ({ ...prev, isOpen: false, }))}
      />

      <MaterialLinkModal
        source={'teacher'}
        isOpen={linking.isOpen}
        material={linkingItem}
        onClose={() => setLinking((prev) => ({ ...prev, isOpen: false, }))}
      />

      <ConfirmModal
        isOpen={toDelete.isOpen}
        onClose={closeDelete}
        onConfirm={() => toDelete.item && deleteMutation.mutate(toDelete.item)}
        requestState={mutationToLoadingState(deleteMutation)}
        description={toDelete.item ? t('confirmDelete', { title: toDelete.item.title, }) : undefined}
      />
    </section>
  );
};

export default MaterialsSection;
