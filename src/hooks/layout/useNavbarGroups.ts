import { useMemo } from 'react';
import { SIDEBAR_GROUPS } from '@/configs/sidebar.config';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import usePermissions from '@/hooks/queries/auth/usePermissions';
import useMyDisciplinesQuery from '@/hooks/queries/disciplines/useMyDisciplinesQuery';
import type { INavAccess } from '@/interfaces/layout/sidebar';

/** Sidebar groups with only the items visible to the current user; empty groups are dropped */
const useNavbarGroups = () => {
  const { data: user, } = useMeQuery();
  const { hasAny, } = usePermissions();
  const { data: myDisciplines, } = useMyDisciplinesQuery(!!user?.teacher);
  const hasMyDisciplines = !!user?.teacher && !!myDisciplines?.length;

  return useMemo(() => {
    const access: INavAccess = { user: user ?? null, hasAny, hasMyDisciplines, };
    return SIDEBAR_GROUPS
      .map((group) => ({ ...group, items: group.items.filter((item) => !item.isVisible || item.isVisible(access)), }))
      .filter((group) => group.items.length > 0);
  }, [user, hasAny, hasMyDisciplines]);
};

export default useNavbarGroups;
