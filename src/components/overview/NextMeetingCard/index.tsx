'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { LuInfo, LuUsersRound } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { getErrorMessage } from '@/lib/errors';
import { formatTimeUntil } from '@/lib/overview';
import { formatMeetingTime, MEETINGS_SERVICES } from '@/lib/meetings';
import { MeetingsQueryKey } from '@/lib/services/meetings.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import useOverviewStatsQuery from '@/hooks/queries/stats/useOverviewStatsQuery';
import useOverviewRole from '@/hooks/overview/useOverviewRole';
import useNow from '@/hooks/shared/useNow';
import type { IMeetingModalsState } from '@/interfaces/meetings/components';
import Panel from '@/components/ui/Panel';
import Button from '@/components/ui/Button';
import MeetingJoinLink from '@/components/meetings/MeetingJoinLink';
import MeetingModals from '@/components/meetings/MeetingModals';

import styles from './styles.module.scss';

const MINUTE = 60 * 1000;

/** The nearest meeting of the teacher role; hidden without one */
const NextMeetingCard = () => {
  const { t, } = useTranslation('meetings');
  const { t: tOverview, } = useTranslation('overview');
  const queryClient = useQueryClient();
  const { data: stats, } = useOverviewStatsQuery();
  const { role, } = useOverviewRole();
  const now = useNow(MINUTE);
  const meeting = role === 'teaching' ? stats?.personal.teaching?.nextMeeting ?? null : null;
  const [modals, setModals] = useState<IMeetingModalsState>({ modal: null, meeting: null, });
  const [isOpening, setIsOpening] = useState(false);

  const startedRef = useRef(new Set<string>());
  useEffect(() => {
    if (!meeting || dayjs(meeting.date).valueOf() > now || startedRef.current.has(meeting.id)) return;
    startedRef.current.add(meeting.id);
    queryClient.invalidateQueries({ queryKey: [StatsQueryKey.Overview], });
  }, [meeting, now, queryClient]);

  if (!meeting) return null;

  const openDetails = async () => {
    setIsOpening(true);
    try {
      const item = await queryClient.fetchQuery({
        queryKey: [MeetingsQueryKey.Meeting, 'teacher', meeting.id],
        queryFn: () => MEETINGS_SERVICES.teacher.getMeeting(meeting.id),
        staleTime: 30 * 1000,
      });
      setModals({ modal: 'details', meeting: item, });
    } catch (error) {
      toast.error(t('nextMeeting.openError', { error: getErrorMessage(error), }));
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <Panel className={styles.card}>
      <span className={styles.icon} aria-hidden><LuUsersRound /></span>
      <div className={styles.main}>
        <span className={styles.label}>{t('nextMeeting.title')}</span>
        <span className={styles.title}>{meeting.title}</span>
        <span className={styles.time}>
          {formatMeetingTime(meeting)}
          {' · '}
          {t('nextMeeting.startsIn', { time: formatTimeUntil(meeting.date, now, tOverview), })}
        </span>
      </div>
      <div className={styles.actions}>
        {meeting.meetingUrl && <MeetingJoinLink url={meeting.meetingUrl} />}
        <Button variant={'secondary'} leftIcon={<LuInfo />} isLoading={isOpening} onClick={openDetails}>
          {t('nextMeeting.details')}
        </Button>
      </div>
      <MeetingModals source={'teacher'} state={modals} onChange={setModals} />
    </Panel>
  );
};

export default NextMeetingCard;
