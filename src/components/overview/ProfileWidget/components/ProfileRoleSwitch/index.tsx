'use client';

import { useTranslation } from 'react-i18next';
import { LuRefreshCw } from 'react-icons/lu';
import type { IProfileRoleSwitchProps } from '@/interfaces/overview/profile';

import styles from './styles.module.scss';

const ProfileRoleSwitch = ({ role, onSwitch, ref, }: IProfileRoleSwitchProps) => {
  const { t, } = useTranslation('overview');
  const label = t(`profile.switchLabel.${role}`);

  return (
    <button
      ref={ref}
      type={'button'}
      className={styles.switch}
      aria-label={label}
      title={label}
      onClick={() => onSwitch(role)}
    >
      <LuRefreshCw className={styles.icon} aria-hidden />
      {t(`profile.switch.${role}`)}
    </button>
  );
};

export default ProfileRoleSwitch;
