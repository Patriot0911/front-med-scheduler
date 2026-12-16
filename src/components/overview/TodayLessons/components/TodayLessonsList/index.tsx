'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { LuStethoscope } from 'react-icons/lu';
import useLessonsQuery from '@/hooks/queries/lessons/useLessonsQuery';
import useNow from '@/hooks/shared/useNow';
import { getErrorMessage } from '@/lib/errors';
import { getLocalDayRange } from '@/lib/overview';
import LessonDetailsModal from '@/components/lessons/LessonDetailsModal';
import EmptyState from '@/components/ui/EmptyState';
import type { ILesson } from '@/interfaces/lessons/lesson';
import type { TLessonsView } from '@/interfaces/lessons/filters';
import type { ITodayLessonsListProps } from '@/interfaces/overview/today';
import type { TOverviewRole } from '@/interfaces/stats/overview';
import TodayLessonRow from '../TodayLessonRow';

import styles from './styles.module.scss';

const MINUTE = 60 * 1000;
const SKELETON_ROWS = 3;

const ROLE_VIEWS: Record<TOverviewRole, TLessonsView> = {
  teaching: 'teaching',
  studying: 'study',
};

const ROLE_SCHEDULES: Record<TOverviewRole, string> = {
  teaching: '/dashboard/teaching',
  studying: '/dashboard/study',
};

type TDetailsState = { isOpen: boolean; lesson: ILesson | null };

const TodayLessonsList = ({ role, }: ITodayLessonsListProps) => {
  const { t, } = useTranslation('overview');
  const now = useNow(MINUTE);
  const { data, isPending, isPlaceholderData, error, } = useLessonsQuery(ROLE_VIEWS[role], getLocalDayRange(now));
  // the lesson is kept after closing so the modal keeps its content during the exit animation
  const [details, setDetails] = useState<TDetailsState>({ isOpen: false, lesson: null, });
  const lessons = data?.items ?? [];

  const renderContent = () => {
    if (isPending || isPlaceholderData) {
      return (
        <ul className={styles.list} aria-busy>
          {Array.from({ length: SKELETON_ROWS, }).map((_, index) => (
            <li key={index} className={styles.skeleton} />
          ))}
        </ul>
      );
    }

    if (error) {
      return (
        <p className={styles.error} role={'alert'}>
          {t('today.loadError', { error: getErrorMessage(error), })}
        </p>
      );
    }

    if (!lessons.length) {
      return (
        <EmptyState
          icon={<LuStethoscope />}
          title={t('today.empty')}
          description={t('today.emptyHint')}
          action={(
            <Link href={ROLE_SCHEDULES[role]} className={styles.link}>
              {t(`today.openSchedule.${role}`)}
            </Link>
          )}
        />
      );
    }

    return (
      <ul className={styles.list}>
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <TodayLessonRow
              lesson={lesson}
              role={role}
              now={now}
              onOpen={(item) => setDetails({ isOpen: true, lesson: item, })}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      {renderContent()}
      <LessonDetailsModal
        isOpen={details.isOpen}
        lesson={details.lesson}
        onClose={() => setDetails((prev) => ({ ...prev, isOpen: false, }))}
      />
    </>
  );
};

export default TodayLessonsList;
