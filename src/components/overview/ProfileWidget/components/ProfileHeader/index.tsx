'use client';

import { useTranslation } from 'react-i18next';
import Avatar from '@/components/ui/Avatar';
import { OVERVIEW_ROLE_ICONS } from '@/configs/overview-stats.config';
import type { IProfileHeaderProps } from '@/interfaces/overview/profile';

import styles from './styles.module.scss';

const ProfileHeader = ({ fullName, role, subtitle, badges = [], }: IProfileHeaderProps) => {
  const { t, } = useTranslation('overview');
  const RoleIcon = role && OVERVIEW_ROLE_ICONS[role];

  return (
    <div className={styles.header} data-section={'header'}>
      <Avatar name={fullName} />
      <div className={styles.info}>
        <span className={styles.name}>{fullName}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        {(role || badges.length > 0) && (
          <span className={styles.badges}>
            {role && RoleIcon && (
              <span className={styles.role}>
                <RoleIcon aria-hidden />
                {t(`roles.${role}`)}
              </span>
            )}
            {badges.map((badge) => <span key={badge} className={styles.badge}>{badge}</span>)}
          </span>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
