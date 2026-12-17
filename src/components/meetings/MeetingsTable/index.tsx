'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { LuPencil, LuTrash2 } from 'react-icons/lu';
import type { IMeeting } from '@/interfaces/meetings/meeting';
import type { IMeetingsTableProps } from '@/interfaces/meetings/components';
import type { ITableAction, ITableColumn } from '@/interfaces/ui/table';
import { formatMeetingTime } from '@/lib/meetings';
import Table from '@/components/ui/Table';

import styles from './styles.module.scss';

const MeetingsTable = ({
  data,
  isLoading,
  isFetching,
  page,
  pageSize,
  total,
  onPageChange,
  emptyText,
  showAuthor = false,
  onOpen,
  onEdit,
  onDelete,
}: IMeetingsTableProps) => {
  const { t, } = useTranslation('meetings');

  const columns = useMemo((): ITableColumn<IMeeting>[] => [
    { key: 'title', title: t('columns.title'), dataBind: 'title', width: '26%', },
    { key: 'date', title: t('columns.date'), width: '24%', render: (meeting) => formatMeetingTime(meeting), },
    {
      key: 'participants',
      title: t('columns.participants'),
      render: (meeting) => (
        <span className={styles.participants}>
          {!!meeting.departments.length && <span>{t('departmentsCount', { count: meeting.departments.length, })}</span>}
          {!!meeting.teachers.length && <span>{t('teachersCount', { count: meeting.teachers.length, })}</span>}
        </span>
      ),
    },
    { key: 'materials', title: t('columns.materials'), width: '10%', align: 'center', render: (meeting) => meeting.materials.length, },
    ...(showAuthor
      ? [{
        key: 'author',
        title: t('columns.author'),
        width: '16%',
        render: (meeting: IMeeting) => meeting.createdByTeacherName ?? t('adminAuthor'),
      },]
      : []),
  ], [t, showAuthor]);

  const actions = useMemo((): ITableAction<IMeeting>[] => [
    {
      key: 'edit',
      icon: <LuPencil />,
      label: t('edit'),
      disabled: (meeting) => !meeting.canEdit,
      onClick: onEdit,
    },
    {
      key: 'delete',
      icon: <LuTrash2 />,
      label: t('delete'),
      variant: 'danger',
      disabled: (meeting) => !meeting.canEdit,
      onClick: onDelete,
    },
  ], [t, onEdit, onDelete]);

  return (
    <Table<IMeeting>
      columns={columns}
      actions={actions}
      rowKey={'id'}
      data={data}
      skeletonRows={5}
      pageSize={pageSize}
      isLoading={isLoading}
      emptyText={emptyText}
      onRowClick={onOpen}
      pagination={{ page, total, onChange: onPageChange, disabled: isFetching, }}
    >
      <Table.Header />
      <Table.Body />
    </Table>
  );
}

export default MeetingsTable;
