'use client';

import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { LuBuilding2, LuCalendar, LuClock, LuHourglass, LuUser, LuUsers } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { cn } from '@/lib/cn';
import { getMeetingEnd } from '@/lib/meetings';
import type { IMeetingDetailsProps } from '@/interfaces/meetings/components';
import RelatedMaterials from '@/components/materials/RelatedMaterials';
import MeetingJoinLink from '../MeetingJoinLink';

import styles from './styles.module.scss';

interface IDetailRow {
  key: string;
  icon: ReactNode;
  label: string;
  value?: ReactNode;
};

const formatDuration = (minutes: number, t: TFunction<'meetings'>) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    hours && t('details.hours', { count: hours, }),
    rest && t('details.minutes', { count: rest, }),
  ].filter(Boolean).join(' ');
};

const joinNames = (items: { name: string }[]) => items.map(({ name, }) => name).join(', ');

const MeetingDetails = ({ source, meeting, }: IMeetingDetailsProps) => {
  const { t, } = useTranslation('meetings');
  const start = dayjs(meeting.date);
  const end = getMeetingEnd(meeting);
  const rows: IDetailRow[] = [
    { key: 'date', icon: <LuCalendar />, label: t('details.date'), value: start.format('ddd, DD MMM YYYY'), },
    {
      key: 'time',
      icon: <LuClock />,
      label: t('details.time'),
      value: `${start.format('HH:mm')} – ${end.format(end.isSame(start, 'day') ? 'HH:mm' : 'DD MMM, HH:mm')}`,
    },
    { key: 'duration', icon: <LuHourglass />, label: t('details.duration'), value: formatDuration(meeting.duration, t), },
    { key: 'author', icon: <LuUser />, label: t('details.author'), value: meeting.createdByTeacherName ?? t('adminAuthor'), },
    { key: 'departments', icon: <LuBuilding2 />, label: t('details.departments'), value: joinNames(meeting.departments), },
    { key: 'teachers', icon: <LuUsers />, label: t('details.teachers'), value: joinNames(meeting.teachers), },
  ];

  return (
    <div className={styles.content}>
      {meeting.meetingUrl && <MeetingJoinLink url={meeting.meetingUrl} />}

      <dl className={styles.details}>
        {rows.map((row) => (
          <div key={row.key} className={cn(styles.row, (row.key === 'departments' || row.key === 'teachers') && styles['row__wide'])}>
            <dt className={styles.label}>
              <span className={styles.icon}>{row.icon}</span>
              {row.label}
            </dt>
            <dd className={cn(styles.value, !row.value && styles['value__empty'])}>
              {row.value || '—'}
            </dd>
          </div>
        ))}
      </dl>

      {!!meeting.notes && (
        <div className={styles.block}>
          <span className={styles['block-title']}>{t('details.notes')}</span>
          <p className={styles.notes}>{meeting.notes}</p>
        </div>
      )}

      <div className={styles.block}>
        {source === 'teacher'
          ? <RelatedMaterials target={{ type: 'meeting', targetId: meeting.id, }} canEdit={meeting.canEdit} />
          : (
            <>
              <span className={styles['block-title']}>{t('details.materials')}</span>
              {meeting.materials.length
                ? (
                  <ul className={styles.materials}>
                    {meeting.materials.map((material) => (
                      <li key={material.id} className={styles['material-title']}>{material.title}</li>
                    ))}
                  </ul>
                )
                : <p className={styles.notes}>—</p>}
            </>
          )}
      </div>
    </div>
  );
};

export default MeetingDetails;
