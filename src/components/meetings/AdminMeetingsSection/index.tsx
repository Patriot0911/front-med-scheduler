'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import dayjs from '@/lib/dayjs';
import { ACCESS } from '@/configs/access.config';
import type { IAdminMeetingsParams } from '@/interfaces/meetings/meeting';
import type { IMeetingModalsState } from '@/interfaces/meetings/components';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import usePermissions from '@/hooks/queries/auth/usePermissions';
import useAdminMeetingsQuery from '@/hooks/queries/meetings/useAdminMeetingsQuery';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { getErrorMessage } from '@/lib/errors';
import Loading from '@/components/ui/Loading';
import MultiSelect from '@/components/ui/MultiSelect';
import MeetingsToolbar from '../MeetingsToolbar';
import MeetingsTable from '../MeetingsTable';
import MeetingModals from '../MeetingModals';
import MeetingsDateFilters from '../MeetingsDateFilters';

import styles from './styles.module.scss';

const PAGE_SIZE = 10;

type TDates = { dateFrom: Date | null; dateTo: Date | null };

const AdminMeetingsSection = () => {
  const { t, } = useTranslation('meetings');
  const { hasAny, isReady, } = usePermissions();
  const canRead = hasAny(ACCESS.meetings.read);
  const canManage = hasAny(ACCESS.meetings.manage);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [dates, setDates] = useState<TDates>({ dateFrom: null, dateTo: null, });
  const [departmentIds, setDepartmentIds] = useState<string[]>([]);
  const { data: departments, } = useDepartmentsDictionaryQuery(canRead);
  const departmentOptions = useMemo(
    (): ISelectOption[] => (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [departments],
  );

  const params = useMemo((): Omit<IAdminMeetingsParams, 'page'> => ({
    pageSize: PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
    ...(dates.dateFrom ? { dateFrom: dayjs(dates.dateFrom).startOf('day').toISOString(), } : {}),
    ...(dates.dateTo ? { dateTo: dayjs(dates.dateTo).endOf('day').toISOString(), } : {}),
    ...(departmentIds.length ? { departmentIds, } : {}),
  }), [debouncedSearch, dates, departmentIds]);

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

  return (
    <section className={styles.section}>
      <p className={styles.description}>{canManage ? t('admin.descriptionManage') : t('admin.descriptionView')}</p>

      <MeetingsToolbar
        search={search}
        onSearchChange={setSearch}
        onCreate={canManage ? () => setModals({ modal: 'form', meeting: null, }) : undefined}
      >
        <MultiSelect
          className={styles.departments}
          options={departmentOptions}
          value={departmentIds}
          onChange={setDepartmentIds}
          placeholder={t('admin.departmentsPlaceholder')}
          searchPlaceholder={t('admin.searchDepartment')}
          searchable
          hideErrorMessage
        />
      </MeetingsToolbar>
      <MeetingsDateFilters dateFrom={dates.dateFrom} dateTo={dates.dateTo} onChange={setDates} />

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
            emptyText={debouncedSearch ? t('nothingFoundFor', { search: debouncedSearch, }) : t('admin.empty')}
            showAuthor
            onOpen={(meeting) => setModals({ modal: 'details', meeting, })}
            onEdit={(meeting) => setModals({ modal: 'form', meeting, })}
            onDelete={(meeting) => setModals({ modal: 'delete', meeting, })}
          />
        )}

      <MeetingModals source={'admin'} state={modals} onChange={setModals} />
    </section>
  );
}

export default AdminMeetingsSection;
