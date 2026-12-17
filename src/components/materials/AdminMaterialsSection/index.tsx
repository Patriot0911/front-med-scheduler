'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LuLink, LuPencil, LuTrash2 } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { ACCESS } from '@/configs/access.config';
import type { IAdminMaterialsParams, IMaterial } from '@/interfaces/materials/material';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import type { ITableAction, ITableColumn } from '@/interfaces/ui/table';
import usePermissions from '@/hooks/queries/auth/usePermissions';
import useAdminMaterialsQuery from '@/hooks/queries/materials/useAdminMaterialsQuery';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import useDisciplinesDictionaryQuery from '@/hooks/queries/dictionaries/useDisciplinesDictionaryQuery';
import useTeachersDictionaryQuery from '@/hooks/queries/dictionaries/useTeachersDictionaryQuery';
import useDeleteMaterialMutation from '@/hooks/mutations/materials/useDeleteMaterialMutation';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { getErrorMessage } from '@/lib/errors';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import { countLinks, MATERIALS_PAGE_SIZE } from '@/lib/materials';
import Loading from '@/components/ui/Loading';
import MultiSelect from '@/components/ui/MultiSelect';
import Switch from '@/components/ui/Switch';
import Table from '@/components/ui/Table';
import ConfirmModal from '@/components/modals/ConfirmModal';
import MaterialFormModal from '../MaterialFormModal';
import MaterialLink from '../MaterialLink';
import MaterialLinkModal from '../MaterialLinkModal';
import MaterialsToolbar from '../MaterialsToolbar';

import styles from './styles.module.scss';

type TMaterialState = { isOpen: boolean; item: IMaterial | null };

const CLOSED: TMaterialState = { isOpen: false, item: null, };

const AdminMaterialsSection = () => {
  const { t, } = useTranslation('materials');
  const { hasAny, isReady, } = usePermissions();
  const canRead = hasAny(ACCESS.materials.read);
  const canManage = hasAny(ACCESS.materials.manage);
  const searchParams = useSearchParams();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [authorIds, setAuthorIds] = useState<string[]>([]);
  const [departmentIds, setDepartmentIds] = useState<string[]>([]);
  const [disciplineIds, setDisciplineIds] = useState<string[]>(() => searchParams.getAll('disciplineIds'));
  const [withoutAuthor, setWithoutAuthor] = useState(false);
  const [unlinked, setUnlinked] = useState(false);

  const { data: teachers, } = useTeachersDictionaryQuery(canRead);
  const { data: departments, } = useDepartmentsDictionaryQuery(canRead);
  const { data: disciplines, } = useDisciplinesDictionaryQuery(canRead);
  const authorOptions = useMemo(
    (): ISelectOption[] => (teachers ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [teachers],
  );
  const departmentOptions = useMemo(
    (): ISelectOption[] => (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [departments],
  );
  const disciplineOptions = useMemo(
    (): ISelectOption[] => (disciplines ?? []).map(({ id, name, departmentName, }) => ({
      value: id,
      label: formatDisciplineLabel(name, departmentName),
    })),
    [disciplines],
  );

  const params = useMemo((): Omit<IAdminMaterialsParams, 'page'> => ({
    pageSize: MATERIALS_PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
    ...(authorIds.length ? { authorIds, } : {}),
    ...(departmentIds.length ? { departmentIds, } : {}),
    ...(disciplineIds.length ? { disciplineIds, } : {}),
    ...(withoutAuthor ? { withoutAuthor, } : {}),
    ...(unlinked ? { unlinked, } : {}),
  }), [debouncedSearch, authorIds, departmentIds, disciplineIds, withoutAuthor, unlinked]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(params);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  const { data, isLoading, isFetching, error, } = useAdminMaterialsQuery({ ...params, page, }, canRead);

  // kept after closing so the modals keep their content during the exit animation
  const [form, setForm] = useState<TMaterialState>(CLOSED);
  const [toDelete, setToDelete] = useState<TMaterialState>(CLOSED);
  const [linking, setLinking] = useState<TMaterialState>(CLOSED);
  const closeDelete = () => setToDelete((prev) => ({ ...prev, isOpen: false, }));
  const deleteMutation = useDeleteMaterialMutation('admin', closeDelete);
  const { reset: resetDelete, } = deleteMutation;

  const linkingItem = data?.items.find(({ id, }) => id === linking.item?.id) ?? linking.item;

  const columns = useMemo((): ITableColumn<IMaterial>[] => [
    {
      key: 'title',
      title: t('columns.title'),
      width: '34%',
      render: (material) => <MaterialLink title={material.title} url={material.url} />,
    },
    {
      key: 'author',
      title: t('columns.author'),
      width: '20%',
      render: (material) => material.createdByTeacherName ?? t('noAuthor'),
    },
    {
      key: 'links',
      title: t('columns.links'),
      width: '10%',
      align: 'center',
      render: (material) => countLinks(material),
    },
    {
      key: 'updatedAt',
      title: t('columns.updatedAt'),
      width: '16%',
      render: (material) => dayjs(material.updatedAt).format('D MMM YYYY'),
    },
  ], [t]);

  const actions = useMemo((): ITableAction<IMaterial>[] => [
    {
      key: 'links',
      icon: <LuLink />,
      label: t('linksAction'),
      onClick: (item) => setLinking({ isOpen: true, item, }),
    },
    {
      key: 'edit',
      icon: <LuPencil />,
      label: t('edit'),
      disabled: (material) => !material.canEdit,
      onClick: (item) => setForm({ isOpen: true, item, }),
    },
    {
      key: 'delete',
      icon: <LuTrash2 />,
      label: t('delete'),
      variant: 'danger',
      disabled: (material) => !material.canEdit,
      onClick: (item) => {
        resetDelete();
        setToDelete({ isOpen: true, item, });
      },
    },
  ], [t, resetDelete]);

  if (!isReady) {
    return <Loading />;
  }

  if (!canRead) {
    return <p className={styles.empty}>{t('admin.noAccess')}</p>;
  }

  const hasFilters = !!debouncedSearch || !!authorIds.length || !!departmentIds.length || !!disciplineIds.length || withoutAuthor || unlinked;

  return (
    <section className={styles.section}>
      <p className={styles.description}>{canManage ? t('admin.descriptionManage') : t('admin.descriptionView')}</p>

      <MaterialsToolbar
        search={search}
        onSearchChange={setSearch}
        onCreate={canManage ? () => setForm({ isOpen: true, item: null, }) : undefined}
      >
        <MultiSelect
          className={styles.filter}
          options={authorOptions}
          value={authorIds}
          onChange={setAuthorIds}
          placeholder={t('admin.authors')}
          searchPlaceholder={t('admin.searchAuthor')}
          searchable
          hideErrorMessage
        />
        <MultiSelect
          className={styles.filter}
          options={departmentOptions}
          value={departmentIds}
          onChange={setDepartmentIds}
          placeholder={t('admin.departments')}
          searchPlaceholder={t('admin.searchDepartment')}
          searchable
          hideErrorMessage
        />
        <MultiSelect
          className={styles.filter}
          options={disciplineOptions}
          value={disciplineIds}
          onChange={setDisciplineIds}
          placeholder={t('filters.disciplines')}
          searchPlaceholder={t('filters.searchDiscipline')}
          searchable
          hideErrorMessage
        />
      </MaterialsToolbar>
      <div className={styles.switches}>
        <Switch checked={withoutAuthor} onChange={setWithoutAuthor} label={t('admin.withoutAuthor')} />
        <Switch checked={unlinked} onChange={setUnlinked} label={t('filters.unlinked')} />
      </div>

      {error && !data
        ? <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>
        : (
          <Table<IMaterial>
            columns={columns}
            actions={actions}
            rowKey={'id'}
            data={data?.items ?? []}
            skeletonRows={5}
            pageSize={MATERIALS_PAGE_SIZE}
            isLoading={isLoading}
            emptyText={hasFilters ? t('nothingFound') : t('admin.empty')}
            onRowClick={(item) => setLinking({ isOpen: true, item, })}
            pagination={{
              page,
              total: data?.meta.count ?? 0,
              onChange: (next) => setPageState({ key: paramsKey, page: next, }),
              disabled: isFetching,
            }}
          >
            <Table.Header />
            <Table.Body />
          </Table>
        )}

      <MaterialFormModal
        source={'admin'}
        isOpen={form.isOpen}
        item={form.item}
        onClose={() => setForm((prev) => ({ ...prev, isOpen: false, }))}
      />

      <MaterialLinkModal
        source={'admin'}
        isOpen={linking.isOpen}
        material={linkingItem}
        readOnly={!canManage}
        onClose={() => setLinking((prev) => ({ ...prev, isOpen: false, }))}
      />

      <ConfirmModal
        isOpen={toDelete.isOpen}
        onClose={closeDelete}
        onConfirm={() => toDelete.item && deleteMutation.mutate(toDelete.item)}
        requestState={mutationToLoadingState(deleteMutation)}
        description={toDelete.item ? t('confirmDeleteAdmin', { title: toDelete.item.title, }) : undefined}
      />
    </section>
  );
};

export default AdminMaterialsSection;
