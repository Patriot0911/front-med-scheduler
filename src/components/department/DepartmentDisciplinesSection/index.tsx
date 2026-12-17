'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { LuLink, LuPencil, LuTrash2 } from 'react-icons/lu';
import type { IDiscipline, IDisciplinesParams } from '@/interfaces/disciplines/discipline';
import type { ITableAction, ITableColumn } from '@/interfaces/ui/table';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useDisciplinesQuery from '@/hooks/queries/disciplines/useDisciplinesQuery';
import useDeleteDisciplineMutation from '@/hooks/mutations/disciplines/useDeleteDisciplineMutation';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { getErrorMessage } from '@/lib/errors';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import Loading from '@/components/ui/Loading';
import Table from '@/components/ui/Table';
import ConfirmModal from '@/components/modals/ConfirmModal';
import DisciplineFormModal from '@/components/disciplines/DisciplineFormModal';
import DisciplineDeleteWarning from '@/components/disciplines/DisciplineDeleteWarning';
import DisciplineMaterialsModal from '@/components/disciplines/DisciplineMaterialsModal';
import DisciplineTeachersCell from '@/components/disciplines/DisciplineTeachersCell';
import DisciplinesToolbar from '@/components/disciplines/DisciplinesToolbar';

import styles from './styles.module.scss';

const PAGE_SIZE = 10;

type TFormState = { isOpen: boolean; item: IDiscipline | null };

const DepartmentDisciplinesSection = () => {
  const { t, } = useTranslation('disciplines');
  const { data: user, } = useMeQuery();
  const isHead = !!user?.teacher?.headOfDepartmentId;

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const params = useMemo((): Omit<IDisciplinesParams, 'page'> => ({
    pageSize: PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
  }), [debouncedSearch]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(params);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  const { data, isLoading, isFetching, error, } = useDisciplinesQuery({ ...params, page, }, isHead);

  // kept after closing so the modals keep their content during the exit animation
  const [form, setForm] = useState<TFormState>({ isOpen: false, item: null, });
  const [toDelete, setToDelete] = useState<TFormState>({ isOpen: false, item: null, });
  const [materials, setMaterials] = useState<TFormState>({ isOpen: false, item: null, });
  const closeDelete = () => setToDelete((prev) => ({ ...prev, isOpen: false, }));
  const deleteMutation = useDeleteDisciplineMutation('department', closeDelete);
  const { reset: resetDelete, } = deleteMutation;

  const columns = useMemo((): ITableColumn<IDiscipline>[] => [
    { key: 'name', title: t('columns.name'), dataBind: 'name', width: '28%', },
    {
      key: 'author',
      title: t('columns.author'),
      width: '20%',
      render: (discipline) => discipline.createdByTeacherName ?? '—',
    },
    {
      key: 'teachers',
      title: t('columns.teachers'),
      render: (discipline) => <DisciplineTeachersCell item={discipline} />,
    },
    { key: 'lessonsCount', title: t('columns.lessonsCount'), dataBind: 'lessonsCount', width: '10%', align: 'center', },
    { key: 'materialsCount', title: t('columns.materialsCount'), dataBind: 'materialsCount', width: '10%', align: 'center', },
  ], [t]);

  const actions = useMemo((): ITableAction<IDiscipline>[] => [
    {
      key: 'edit',
      icon: <LuPencil />,
      label: t('edit'),
      disabled: (discipline) => !discipline.canEdit,
      onClick: (item) => setForm({ isOpen: true, item, }),
    },
    {
      key: 'materials',
      icon: <LuLink />,
      label: t('materialsAction'),
      onClick: (item) => setMaterials({ isOpen: true, item, }),
    },
    {
      key: 'delete',
      icon: <LuTrash2 />,
      label: t('delete'),
      variant: 'danger',
      disabled: (discipline) => !discipline.canEdit,
      onClick: (item) => {
        resetDelete();
        setToDelete({ isOpen: true, item, });
      },
    },
  ], [t, resetDelete]);

  if (!user) {
    return <Loading />;
  }

  if (!isHead) {
    return <p className={styles.empty}>{t('noAccess')}</p>;
  }

  const emptyText = debouncedSearch ? t('nothingFoundFor', { search: debouncedSearch, }) : t('empty');

  return (
    <section className={styles.section}>
      <p className={styles.description}>{t('description')}</p>

      <DisciplinesToolbar
        search={search}
        onSearchChange={setSearch}
        onCreate={() => setForm({ isOpen: true, item: null, })}
      />

      {error && !data
        ? <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>
        : (
          <Table<IDiscipline>
            columns={columns}
            actions={actions}
            rowKey={'id'}
            data={data?.items ?? []}
            skeletonRows={5}
            pageSize={PAGE_SIZE}
            isLoading={isLoading}
            emptyText={emptyText}
            onRowClick={(item) => item.canEdit && setForm({ isOpen: true, item, })}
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

      <DisciplineFormModal
        source={'department'}
        isOpen={form.isOpen}
        item={form.item}
        onClose={() => setForm((prev) => ({ ...prev, isOpen: false, }))}
      />

      <DisciplineMaterialsModal
        source={'teacher'}
        canAdd
        isOpen={materials.isOpen}
        item={materials.item}
        onClose={() => setMaterials((prev) => ({ ...prev, isOpen: false, }))}
      />

      <ConfirmModal
        isOpen={toDelete.isOpen}
        onClose={closeDelete}
        onConfirm={() => toDelete.item && deleteMutation.mutate(toDelete.item)}
        requestState={mutationToLoadingState(deleteMutation)}
        description={toDelete.item ? t('confirmDelete', { name: toDelete.item.name, }) : undefined}
      >
        {toDelete.item && <DisciplineDeleteWarning item={toDelete.item} />}
      </ConfirmModal>
    </section>
  );
}

export default DepartmentDisciplinesSection;
