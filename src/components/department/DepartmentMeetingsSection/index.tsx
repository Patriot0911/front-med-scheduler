'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import type { IMeetingsParams } from '@/interfaces/meetings/meeting';
import type { IMeetingModalsState } from '@/interfaces/meetings/components';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useCreatedMeetingsQuery from '@/hooks/queries/meetings/useCreatedMeetingsQuery';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import { getErrorMessage } from '@/lib/errors';
import Loading from '@/components/ui/Loading';
import MeetingsToolbar from '@/components/meetings/MeetingsToolbar';
import MeetingsTable from '@/components/meetings/MeetingsTable';
import MeetingModals from '@/components/meetings/MeetingModals';

import styles from './styles.module.scss';

const PAGE_SIZE = 10;

const DepartmentMeetingsSection = () => {
  const { t, } = useTranslation('meetings');
  const { data: user, } = useMeQuery();
  const isHead = !!user?.teacher?.headOfDepartmentId;

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const params = useMemo((): Omit<IMeetingsParams, 'page'> => ({
    pageSize: PAGE_SIZE,
    ...(debouncedSearch ? { search: debouncedSearch, } : {}),
  }), [debouncedSearch]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(params);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  const { data, isLoading, isFetching, error, } = useCreatedMeetingsQuery({ ...params, page, }, isHead);
  const [modals, setModals] = useState<IMeetingModalsState>({ modal: null, meeting: null, });

  if (!user) {
    return <Loading />;
  }

  if (!isHead) {
    return <p className={styles.empty}>{t('department.noAccess')}</p>;
  }

  return (
    <section className={styles.section}>
      <p className={styles.description}>{t('department.description')}</p>

      <MeetingsToolbar
        search={search}
        onSearchChange={setSearch}
        onCreate={() => setModals({ modal: 'form', meeting: null, })}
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
            emptyText={debouncedSearch ? t('nothingFoundFor', { search: debouncedSearch, }) : t('department.empty')}
            onOpen={(meeting) => setModals({ modal: 'details', meeting, })}
            onEdit={(meeting) => setModals({ modal: 'form', meeting, })}
            onDelete={(meeting) => setModals({ modal: 'delete', meeting, })}
          />
        )}

      <MeetingModals source={'teacher'} state={modals} onChange={setModals} />
    </section>
  );
}

export default DepartmentMeetingsSection;
