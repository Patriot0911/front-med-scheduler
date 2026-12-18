'use client';

import { useTranslation } from 'react-i18next';
import { useCallback, useMemo, useState } from 'react';
import { ACCESS } from '@/configs/access.config';
import type { IAdminMeetingsParams, IMeetingsFilters } from '@/interfaces/meetings/meeting';
import type { IMeetingModalsState } from '@/interfaces/meetings/components';
import usePermissions from '@/hooks/queries/auth/usePermissions';
import useAdminMeetingsQuery from '@/hooks/queries/meetings/useAdminMeetingsQuery';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { getErrorMessage } from '@/lib/errors';
import { countMeetingsFilters, EMPTY_MEETINGS_FILTERS, toMeetingsFilterParams } from '@/lib/meetings';
import Loading from '@/components/ui/Loading';
import MeetingsToolbar from '../MeetingsToolbar';
import MeetingsTable from '../MeetingsTable';
import MeetingModals from '../MeetingModals';
import MeetingsFiltersModal from '../MeetingsFiltersModal';

import styles from './styles.module.scss';

const PAGE_SIZE = 10;

const AdminMeetingsSection = () => {
  const { t, } = useTranslation('meetings');
  const { hasAny, isReady, } = usePermissions();
  const canRead = hasAny(ACCESS.meetings.read);
  const canManage = hasAny(ACCESS.meetings.manage);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [filters, setFilters] = useState<IMeetingsFilters>(EMPTY_MEETINGS_FILTERS);
  const activeFiltersCount = countMeetingsFilters(filters);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const closeFilters = useCallback(() => setIsFiltersOpen(false), []);

  const params = useMemo((): Omit<IAdminMeetingsParams, 'page'> => ({
    pageSize: PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
    ...toMeetingsFilterParams(filters),
  }), [debouncedSearch, filters]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(params);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  const { data, isLoading, isFetching, error, } = useAdminMeetingsQuery({ ...params, page, }, canRead);
  const [modals, setModals] = useState<IMeetingModalsState>({ modal: null, meeting: null, });

  if (!isReady) {
    return <Loading />;
  }

  if (!canRead) {
    return <p className={styles.empty}>{t('admin.noAccess')}</p>;
  }

  const getEmptyText = () => {
    if (debouncedSearch) return t('nothingFoundFor', { search: debouncedSearch, });
    return activeFiltersCount > 0 ? t('filters.nothingFound') : t('admin.empty');
  };

  return (
    <section className={styles.section}>
      <p className={styles.description}>{canManage ? t('admin.descriptionManage') : t('admin.descriptionView')}</p>

      <MeetingsToolbar
        search={search}
        onSearchChange={setSearch}
        onCreate={canManage ? () => setModals({ modal: 'form', meeting: null, }) : undefined}
        onFiltersOpen={() => setIsFiltersOpen(true)}
        activeFiltersCount={activeFiltersCount}
      />

      {error && !data
        ? <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>
        : (
          <MeetingsTable
            data={data?.items ?? []}
            isLoading={isLoading}
            isFetching={isFetching}
            page={page}
            pageSize={PAGE_SIZE}
            total={data?.meta.count ?? 0}
            onPageChange={(next) => setPageState({ key: paramsKey, page: next, })}
            emptyText={getEmptyText()}
            showAuthor
            onOpen={(meeting) => setModals({ modal: 'details', meeting, })}
            onEdit={(meeting) => setModals({ modal: 'form', meeting, })}
            onDelete={(meeting) => setModals({ modal: 'delete', meeting, })}
          />
        )}

      <MeetingsFiltersModal
        isOpen={isFiltersOpen}
        onClose={closeFilters}
        filters={filters}
        onApply={setFilters}
      />

      <MeetingModals source={'admin'} state={modals} onChange={setModals} />
    </section>
  );
}

export default AdminMeetingsSection;
