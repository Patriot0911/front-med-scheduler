'use client';

import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { LuBuilding2, LuCalendar, LuLink, LuNotebookPen, LuUser, LuUsers } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { getMeetingEnd } from '@/lib/meetings';
import type { IMeetingDetailsProps } from '@/interfaces/meetings/components';
import DetailSection from '@/components/ui/DetailSection';
import TagList from '@/components/ui/TagList';
import LinkedMaterialsSection from '@/components/materials/LinkedMaterialsSection';
import MaterialsCompactList from '@/components/materials/MaterialsCompactList';
import MeetingJoinLink from '../MeetingJoinLink';

import styles from './styles.module.scss';

const formatDuration = (minutes: number, t: TFunction<'meetings'>) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    hours && t('details.hours', { count: hours, }),
    rest && t('details.minutes', { count: rest, }),
  ].filter(Boolean).join(' ');
};

const toTags = (items: { id: string; name: string }[]) => items.map(({ id, name, }) => ({ key: id, label: name, }));

const MeetingDetails = ({ source, meeting, }: IMeetingDetailsProps) => {
  const { t, } = useTranslation('meetings');
  const start = dayjs(meeting.date);
  const end = getMeetingEnd(meeting);

  return (
    <div className={styles.content}>
      <div className={styles.summary}>
        <span className={styles['summary-icon']} aria-hidden><LuCalendar /></span>
        <div className={styles['summary-text']}>
          <span className={styles.date}>{start.format('dddd, D MMMM YYYY')}</span>
          <span className={styles.time}>
            {start.format('HH:mm')} – {end.format(end.isSame(start, 'day') ? 'HH:mm' : 'D MMM, HH:mm')}
            <span className={styles.duration}>{formatDuration(meeting.duration, t)}</span>
          </span>
        </div>
        {meeting.meetingUrl && <MeetingJoinLink url={meeting.meetingUrl} className={styles.join} />}
      </div>

      <DetailSection icon={<LuUser />} label={t('details.author')}>
        <span className={styles.value}>{meeting.createdByTeacherName ?? t('adminAuthor')}</span>
      </DetailSection>

      <DetailSection icon={<LuUsers />} label={t('details.teachers')}>
        {meeting.teachers.length
          ? <TagList items={toTags(meeting.teachers)} />
          : <span className={styles.empty}>—</span>}
      </DetailSection>

      {!!meeting.departments.length && (
        <DetailSection icon={<LuBuilding2 />} label={t('details.departments')}>
          <TagList items={toTags(meeting.departments)} />
        </DetailSection>
      )}

      {!!meeting.notes && (
        <DetailSection icon={<LuNotebookPen />} label={t('details.notes')}>
          <p className={styles.notes}>{meeting.notes}</p>
        </DetailSection>
      )}

      {source === 'teacher'
        ? (
          <LinkedMaterialsSection
            target={{ type: 'meeting', targetId: meeting.id, }}
            subject={meeting.title}
            canEdit={meeting.canEdit}
          />
        )
        : (
          <DetailSection icon={<LuLink />} label={t('details.materials')}>
            {meeting.materials.length
              ? <MaterialsCompactList items={meeting.materials} />
              : <span className={styles.empty}>—</span>}
          </DetailSection>
        )}
    </div>
  );
};

export default MeetingDetails;
