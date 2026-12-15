'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import dayjs from '@/lib/dayjs';
import { getErrorMessage } from '@/lib/errors';
import { StatsQueryKey } from '@/lib/services/stats.service';
import useOverviewStatsQuery from '@/hooks/queries/stats/useOverviewStatsQuery';
import useLessonQuery from '@/hooks/queries/lessons/useLessonQuery';
import useNow from '@/hooks/shared/useNow';
import { OVERVIEW_ROLE_ICONS, OVERVIEW_ROLES, OVERVIEW_STATS } from '@/configs/overview-stats.config';
import type { IOverviewPersonalStatConfig, IOverviewStatContext, IStatCardProps, TOverviewStatConfig } from '@/interfaces/overview/stats';
import type { INextLessonShort, IOverviewStats, TOverviewRole } from '@/interfaces/stats/overview';
import LessonDetailsModal from '@/components/lessons/LessonDetailsModal';
import StatCard from '../StatCard';
import FlipStatCard from '../FlipStatCard';

import styles from './styles.module.scss';

const MINUTE = 60 * 1000;

type TLessonModalState = { isOpen: boolean; lessonId: string | null };

const OverviewStats = () => {
  const { t, } = useTranslation('overview');
  const queryClient = useQueryClient();
  const { data: stats, isPending, error, } = useOverviewStatsQuery();
  const now = useNow(MINUTE);
  const context: IOverviewStatContext = { t, now, };

  // the id is kept after closing so the modal keeps its content during the exit animation
  const [lessonModal, setLessonModal] = useState<TLessonModalState>({ isOpen: false, lessonId: null, });
  const lessonQuery = useLessonQuery(lessonModal.lessonId);

  const startedRef = useRef(new Set<string>());
  useEffect(() => {
    const started = OVERVIEW_ROLES
      .map((role) => stats?.personal[role]?.nextLesson)
      .filter((lesson): lesson is INextLessonShort => (
        !!lesson && dayjs(lesson.date).valueOf() <= now && !startedRef.current.has(lesson.id)
      ));
    if (!started.length) return;
    started.forEach((lesson) => startedRef.current.add(lesson.id));
    queryClient.invalidateQueries({ queryKey: [StatsQueryKey.Overview], });
  }, [now, stats, queryClient]);

  useEffect(() => {
    if (lessonModal.isOpen && lessonQuery.error) {
      toast.error(t('stats.openLessonError', { error: getErrorMessage(lessonQuery.error), }));
    }
  }, [lessonModal.isOpen, lessonQuery.error, t]);

  const openLesson = (lessonId: string) => {
    if (lessonId === lessonModal.lessonId && lessonQuery.isError) {
      lessonQuery.refetch();
    }
    setLessonModal({ isOpen: true, lessonId, });
  };

  const getBaseProps = (config: TOverviewStatConfig): Omit<IStatCardProps, 'state'> => ({
    title: t(config.titleKey),
    icon: config.icon,
    color: config.color,
    isValueCompact: config.isValueCompact,
  });

  const getStatus = (config: TOverviewStatConfig): IStatCardProps | null => {
    const base = getBaseProps(config);
    if (config.status === 'soon') return { ...base, state: 'soon', message: t('stats.soon'), };
    if (isPending) return { ...base, state: 'loading', };
    if (error || !stats) {
      return { ...base, state: 'error', message: t('stats.loadError', { error: getErrorMessage(error), }), };
    }
    return null;
  };

  const getRoleSide = (config: IOverviewPersonalStatConfig, data: IOverviewStats, role: TOverviewRole): IStatCardProps => {
    const RoleIcon = OVERVIEW_ROLE_ICONS[role];
    const roleStats = data.personal[role];
    const badge = <><RoleIcon aria-hidden />{t(`roles.${role}`)}</>;
    const base = { ...getBaseProps(config), badge, };
    const content = roleStats && config.render(roleStats, context);
    if (!roleStats || !content) {
      return { ...base, state: 'empty', message: config.emptyKey && t(config.emptyKey), };
    }
    const lessonId = config.getLessonId?.(roleStats);
    return {
      ...base,
      state: 'ready',
      ...content,
      onClick: lessonId ? () => openLesson(lessonId) : undefined,
      isBusy: !!lessonId && lessonModal.lessonId === lessonId && lessonQuery.isFetching,
      ariaLabel: lessonId ? t('stats.nextLesson.open') : undefined,
    };
  };

  const renderCard = (config: TOverviewStatConfig) => {
    const status = getStatus(config);
    if (status || !stats) return <StatCard key={config.key} {...(status ?? { ...getBaseProps(config), state: 'loading', })} />;

    if (config.kind === 'general') {
      const content = config.render(stats, context);
      return content
        ? <StatCard key={config.key} {...getBaseProps(config)} state={'ready'} {...content} />
        : <StatCard key={config.key} {...getBaseProps(config)} state={'empty'} message={config.emptyKey && t(config.emptyKey)} />;
    }

    const roles = OVERVIEW_ROLES.filter((role) => stats.personal[role]);
    if (!roles.length) {
      return <StatCard key={config.key} {...getBaseProps(config)} state={'empty'} message={t('noProfile')} />;
    }
    if (roles.length === 1) {
      return <StatCard key={config.key} {...getRoleSide(config, stats, roles[0])} />;
    }
    return (
      <FlipStatCard
        key={config.key}
        front={getRoleSide(config, stats, 'teaching')}
        back={getRoleSide(config, stats, 'studying')}
        flipLabel={t('stats.flip')}
      />
    );
  };

  return (
    <section className={styles.section} aria-label={t('stats.title')}>
      <div className={styles.grid}>
        {OVERVIEW_STATS.map(renderCard)}
      </div>
      <LessonDetailsModal
        isOpen={lessonModal.isOpen && !!lessonQuery.data}
        lesson={lessonQuery.data ?? null}
        onClose={() => setLessonModal((prev) => ({ ...prev, isOpen: false, }))}
      />
    </section>
  );
};

export default OverviewStats;
