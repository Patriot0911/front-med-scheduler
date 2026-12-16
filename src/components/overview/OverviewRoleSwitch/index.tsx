'use client';

import { useTranslation } from 'react-i18next';
import useOverviewRole from '@/hooks/overview/useOverviewRole';
import Tabs from '@/components/ui/Tabs';
import { OVERVIEW_ROLE_ICONS } from '@/configs/overview-stats.config';
import type { ITabItem } from '@/interfaces/ui/tabs';
import type { TOverviewRole } from '@/interfaces/stats/overview';

const OverviewRoleSwitch = () => {
  const { t, } = useTranslation('overview');
  const { role, availableRoles, setRole, } = useOverviewRole();

  if (availableRoles.length < 2 || !role) return null;

  const items = availableRoles.map((item): ITabItem<TOverviewRole> => {
    const Icon = OVERVIEW_ROLE_ICONS[item];
    return {
      key: item,
      data: item,
      label: t(`roles.${item}`),
      icon: <Icon />,
    };
  });

  return (
    <Tabs
      items={items}
      value={role}
      onChange={setRole}
      collapseLabels
      aria-label={t('roleSwitch')}
    />
  );
};

export default OverviewRoleSwitch;
