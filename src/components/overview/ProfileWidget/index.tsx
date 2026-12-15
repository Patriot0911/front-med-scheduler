'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/errors';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useOverviewStatsQuery from '@/hooks/queries/stats/useOverviewStatsQuery';
import useOverviewRole from '@/hooks/overview/useOverviewRole';
import { OVERVIEW_ROLE_ICONS, OVERVIEW_ROLES } from '@/configs/overview-stats.config';
import type { IProfileWidgetProps } from '@/interfaces/overview/profile';
import type { IOverviewStats, TOverviewRole } from '@/interfaces/stats/overview';
import ProfileFace from './components/ProfileFace';
import ProfileHeader from './components/ProfileHeader';
import ProfileRoleSwitch from './components/ProfileRoleSwitch';
import TeachingProfileSide from './components/TeachingProfileSide';
import StudyingProfileSide from './components/StudyingProfileSide';
import AccountProfileSide from './components/AccountProfileSide';

import styles from './styles.module.scss';

const ROLE_COLORS = { teaching: 'primary', studying: 'accent', } as const;

/**
 * The user's profile by role: both profiles — two faces turned by the switch in the header (the choice is
 * the page-wide `useOverviewRole`), one — just it, none — the account only. The hidden face is inert, so
 * after a switch the focus moves to the switch of the face that came forward.
 */
const ProfileWidget = ({ className, }: IProfileWidgetProps) => {
  const { t, } = useTranslation('overview');
  const { data: user, } = useMeQuery();
  const { data: stats, isPending, error, } = useOverviewStatsQuery();
  const { role, availableRoles, setRole, } = useOverviewRole();

  const switchRefs = useRef<Partial<Record<TOverviewRole, HTMLButtonElement | null>>>({});
  const focusRoleRef = useRef<TOverviewRole | null>(null);

  useEffect(() => {
    if (!role || focusRoleRef.current !== role) return;
    focusRoleRef.current = null;
    switchRefs.current[role]?.focus();
  }, [role]);

  const switchTo = (next: TOverviewRole) => {
    focusRoleRef.current = next;
    setRole(next);
  };

  const renderSide = (data: IOverviewStats, side: TOverviewRole, action?: ReactNode): ReactNode => {
    const fullName = user?.fullName ?? '';
    const { teaching, studying, } = data.personal;
    return (
      <ProfileFace color={ROLE_COLORS[side]} icon={OVERVIEW_ROLE_ICONS[side]} action={action}>
        {side === 'teaching' && teaching && <TeachingProfileSide fullName={fullName} stats={teaching} />}
        {side === 'studying' && studying && <StudyingProfileSide fullName={fullName} stats={studying} />}
      </ProfileFace>
    );
  };

  const renderContent = (): ReactNode => {
    if (!user) return <div className={styles.skeleton} aria-hidden />;

    const account = (
      <ProfileFace color={'primary'}>
        <AccountProfileSide user={user} />
      </ProfileFace>
    );
    if (!availableRoles.length) return account;

    if (isPending) return <div className={styles.skeleton} aria-hidden />;
    if (error || !stats) {
      return (
        <ProfileFace color={'primary'}>
          <ProfileHeader fullName={user.fullName} />
          <p className={styles.error}>{t('profile.loadError', { error: getErrorMessage(error), })}</p>
        </ProfileFace>
      );
    }

    const sides = OVERVIEW_ROLES.filter((side) => stats.personal[side]);
    if (!sides.length) return account;
    if (sides.length === 1) return renderSide(stats, sides[0]);

    const [front, back] = sides;
    const isFlipped = role === back;
    const renderSwitch = (side: TOverviewRole, target: TOverviewRole) => (
      <ProfileRoleSwitch
        role={target}
        onSwitch={switchTo}
        ref={(element) => { switchRefs.current[side] = element; }}
      />
    );

    return (
      <div className={styles.flip} data-flipped={isFlipped}>
        <div className={cn(styles.face, styles.front)} inert={isFlipped} aria-hidden={isFlipped}>
          {renderSide(stats, front, renderSwitch(front, back))}
        </div>
        <div className={cn(styles.face, styles.back)} inert={!isFlipped} aria-hidden={!isFlipped}>
          {renderSide(stats, back, renderSwitch(back, front))}
        </div>
      </div>
    );
  };

  return (
    <section
      className={cn(styles.widget, className)}
      aria-label={t('profile.title')}
      aria-busy={!user || (!!availableRoles.length && isPending)}
    >
      {renderContent()}
    </section>
  );
};

export default ProfileWidget;
