'use client';

import { useTranslation } from 'react-i18next';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useTabParam from '@/hooks/shared/useTabParam';
import useOverviewRole from '@/hooks/overview/useOverviewRole';
import Tabs from '@/components/ui/Tabs';
import SubHeading from '@/components/ui/headings/SubHeading';
import Loading from '@/components/ui/Loading';
import { OVERVIEW_ROLE_ICONS, OVERVIEW_ROLES } from '@/configs/overview-stats.config';
import type { ITabItem } from '@/interfaces/ui/tabs';
import type { TOverviewRole } from '@/interfaces/stats/overview';
import TodayLessonsList from './components/TodayLessonsList';

import styles from './styles.module.scss';

const TAB_PARAM = 'today';

const TodayLessons = () => {
  const { t, } = useTranslation('overview');
  const { data: user, } = useMeQuery();
  const { role: overviewRole, } = useOverviewRole();

  const getDisabledReason = (role: TOverviewRole): string | undefined => {
    if (role === 'teaching') return user?.teacher ? undefined : t('today.disabled.noTeacher');
    if (!user?.student) return t('today.disabled.noStudent');
    return user.student.studentGroupId ? undefined : t('today.disabled.noGroup');
  };
  const disabledReasons = Object.fromEntries(OVERVIEW_ROLES.map((role) => [role, getDisabledReason(role)])) as Record<TOverviewRole, string | undefined>;
  const availableRoles = OVERVIEW_ROLES.filter((role) => !disabledReasons[role]);
  const { tab, setTab, } = useTabParam(availableRoles, TAB_PARAM, overviewRole);

  const items = OVERVIEW_ROLES.map((role): ITabItem<TOverviewRole> => {
    const Icon = OVERVIEW_ROLE_ICONS[role];
    return {
      key: role,
      data: role,
      label: t(`today.tabs.${role}`),
      icon: <Icon />,
      isDisabled: !!disabledReasons[role],
      disabledReason: disabledReasons[role],
    };
  });

  return (
    <section className={styles.section}>
      <SubHeading level={2} className={styles.title}>{t('today.title')}</SubHeading>
      {!user
        ? <Loading />
        : (
          <>
            <div className={styles.toolbar}>
              <Tabs
                className={styles.tabs}
                items={items}
                value={tab ?? ''}
                onChange={setTab}
                isStretched
              />
            </div>
            {tab
              ? <TodayLessonsList role={tab} />
              : <p className={styles.empty}>{t('today.noProfile')}</p>}
          </>
        )}
    </section>
  );
};

export default TodayLessons;
