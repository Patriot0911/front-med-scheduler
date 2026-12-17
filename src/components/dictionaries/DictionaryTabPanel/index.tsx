'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { dictionariesConfig } from '@/configs/dictionaries.config';
import { IDictionaryRow, TDictionaryFilters, TDictionaryKey, TDictionaryView } from '@/interfaces/dictionaries/tables';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import useTabParam from '@/hooks/shared/useTabParam';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import SubHeading from '@/components/ui/headings/SubHeading';
import ConfirmModal from '@/components/modals/ConfirmModal';
import DictionaryToolbar from '../DictionaryToolbar';
import DictionaryTable from '../DictionaryTable';
import DictionaryViewSwitch from '../DictionaryViewSwitch';

import styles from './styles.module.scss';

interface IDictionaryTabPanelProps {
  dictionaryKey: TDictionaryKey;
  canManage: boolean;
};

const TABLE_ONLY: TDictionaryView[] = ['table'];
const TABLE_AND_CALENDAR: TDictionaryView[] = ['table', 'calendar'];

type TFormState = { isOpen: boolean; item: IDictionaryRow | null };
type TRowActionState = { key: string | null; item: IDictionaryRow | null };

/** Content of one dictionary tab. Mounted per tab (keyed by it), so paging / search start fresh. */
const DictionaryTabPanel = ({ dictionaryKey, canManage, }: IDictionaryTabPanelProps) => {
  const { t, } = useTranslation('dictionaries');
  const config = dictionariesConfig[dictionaryKey];
  const CalendarView = config.CalendarView;
  const { tab: view = 'table', setTab: setView, } = useTabParam(CalendarView ? TABLE_AND_CALENDAR : TABLE_ONLY, 'view');

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [filters, setFilters] = useState<TDictionaryFilters>({});
  const [form, setForm] = useState<TFormState>({ isOpen: false, item: null, });
  const [itemToDelete, setItemToDelete] = useState<IDictionaryRow | null>(null);
  // the item is kept after closing so the modal keeps its content during the exit animation
  const [rowAction, setRowAction] = useState<TRowActionState>({ key: null, item: null, });

  const deleteMutation = useDictionaryMutation({
    mutationFn: (item: IDictionaryRow) => config.remove(item.id),
    invalidateKeys: [config.queryKey, ...(config.relatedQueryKeys ?? [])],
    successMessage: t(`${dictionaryKey}.deleted`),
    onSuccess: () => setItemToDelete(null),
  });

  const FormModal = config.FormModal;
  const Filters = config.Filters;
  const DeleteDetails = config.DeleteDetails;

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <SubHeading level={2}>{t(`${dictionaryKey}.title`)}</SubHeading>
        <p className={styles.description}>{t(`${dictionaryKey}.description`)}</p>
      </header>

      {CalendarView && <DictionaryViewSwitch value={view} onChange={setView} />}

      {CalendarView && view === 'calendar' ? <CalendarView canManage={canManage} /> : (
        <>
          <DictionaryToolbar
            search={search}
            onSearchChange={(next) => {
              setSearch(next);
              setPage(1);
            }}
            addLabel={t(`${dictionaryKey}.add`)}
            canManage={canManage}
            onCreate={() => setForm({ isOpen: true, item: null, })}
          >
            {Filters && (
              <Filters
                value={filters}
                onChange={(next) => {
                  setFilters(next);
                  setPage(1);
                }}
              />
            )}
          </DictionaryToolbar>

          <DictionaryTable
            selectedDictionaryKey={dictionaryKey}
            page={page}
            search={debouncedSearch}
            filters={filters}
            canManage={canManage}
            onPageChange={setPage}
            onEdit={(item) => setForm({ isOpen: true, item, })}
            onDelete={(item) => {
              deleteMutation.reset();
              setItemToDelete(item);
            }}
            onRowAction={(key, item) => setRowAction({ key, item, })}
          />
        </>
      )}

      <FormModal
        isOpen={form.isOpen}
        item={form.item}
        onClose={() => setForm((prev) => ({ ...prev, isOpen: false, }))}
      />

      {config.rowActions?.map(({ key, Modal: RowActionModal, }) => (
        <RowActionModal
          key={key}
          isOpen={rowAction.key === key}
          item={rowAction.item}
          onClose={() => setRowAction((prev) => ({ ...prev, key: null, }))}
        />
      ))}

      <ConfirmModal
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={() => itemToDelete && deleteMutation.mutate(itemToDelete)}
        requestState={mutationToLoadingState(deleteMutation)}
        description={itemToDelete
          ? t(`${dictionaryKey}.confirmDelete`, { name: config.getItemLabel(itemToDelete), })
          : undefined}
      >
        {DeleteDetails && itemToDelete && <DeleteDetails item={itemToDelete} />}
      </ConfirmModal>
    </div>
  );
}

export default DictionaryTabPanel;
