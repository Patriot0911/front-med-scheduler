'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { LuLibrary } from 'react-icons/lu';
import type { IMaterial, IMaterialsParams, TMaterialsScope } from '@/interfaces/materials/material';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import type { ITabItem } from '@/interfaces/ui/tabs';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useMaterialsQuery from '@/hooks/queries/materials/useMaterialsQuery';
import useDisciplinesDictionaryQuery from '@/hooks/queries/dictionaries/useDisciplinesDictionaryQuery';
import useDeleteMaterialMutation from '@/hooks/mutations/materials/useDeleteMaterialMutation';
import useUnlinkMaterialMutation from '@/hooks/mutations/materials/useUnlinkMaterialMutation';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { getErrorMessage } from '@/lib/errors';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import { MATERIALS_PAGE_SIZE } from '@/lib/materials';
import Loading from '@/components/ui/Loading';
import EmptyState from '@/components/ui/EmptyState';
import MultiSelect from '@/components/ui/MultiSelect';
import Pagination from '@/components/ui/Pagination';
import Switch from '@/components/ui/Switch';
import Tabs from '@/components/ui/Tabs';
import ConfirmModal from '@/components/modals/ConfirmModal';
import MaterialFormModal from '../MaterialFormModal';
import MaterialItem from '../MaterialItem';
import MaterialLinkModal from '../MaterialLinkModal';
import MaterialsToolbar from '../MaterialsToolbar';

import styles from './styles.module.scss';

type TMaterialState = { isOpen: boolean; item: IMaterial | null };

const CLOSED: TMaterialState = { isOpen: false, item: null, };

/** The teacher's library: every material visible to me, with its links */
const MaterialsSection = () => {
  const { t, } = useTranslation('materials');
  const { data: user, } = useMeQuery();
  const isTeacher = !!user?.teacher;

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [scope, setScope] = useState<TMaterialsScope>('all');
  const [disciplineIds, setDisciplineIds] = useState<string[]>([]);
  const [unlinked, setUnlinked] = useState(false);

  const { data: disciplines, } = useDisciplinesDictionaryQuery(isTeacher);
  const disciplineOptions = useMemo(
    (): ISelectOption[] => (disciplines ?? []).map(({ name, departmentName, id, }) => ({
      value: id,
      label: formatDisciplineLabel(name, departmentName),
    })),
    [disciplines],
  );

  const params = useMemo((): Omit<IMaterialsParams, 'page'> => ({
    pageSize: MATERIALS_PAGE_SIZE,
    scope,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
    ...(disciplineIds.length ? { disciplineIds, } : {}),
    ...(unlinked ? { unlinked, } : {}),
  }), [debouncedSearch, scope, disciplineIds, unlinked]);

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

  const hasFilters = !!debouncedSearch || !!disciplineIds.length || unlinked || scope === 'own';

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
      >
        <Tabs<TMaterialsScope> items={scopeTabs} value={scope} onChange={setScope} aria-label={t('scope.label')} />
        <MultiSelect
          className={styles.disciplines}
          options={disciplineOptions}
          value={disciplineIds}
          onChange={setDisciplineIds}
          placeholder={t('filters.disciplines')}
          searchPlaceholder={t('filters.searchDiscipline')}
          searchable
          hideErrorMessage
        />
        <Switch checked={unlinked} onChange={setUnlinked} label={t('filters.unlinked')} />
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
