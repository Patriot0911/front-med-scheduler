import { useCallback } from 'react';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import usePersistentState from '@/hooks/shared/usePersistentState';
import { getAvailableOverviewRoles } from '@/lib/overview';
import type { TOverviewRole } from '@/interfaces/stats/overview';

const STORAGE_KEY = 'overview.profileRole';

/**
 * The role the Overview page is shown for: the profile widget side, the front of the personal cards and
 * the default «Today» tab. Saved per account; a saved role without a profile falls back to the first available one.
 */
const useOverviewRole = () => {
  const { data: user, } = useMeQuery();
  const availableRoles = getAvailableOverviewRoles(user ?? null);
  const [savedRole, setSavedRole] = usePersistentState<TOverviewRole | null>(`${STORAGE_KEY}.${user?.id ?? ''}`, null);

  const role: TOverviewRole | null = savedRole && availableRoles.includes(savedRole)
    ? savedRole
    : availableRoles[0] ?? null;

  const userId = user?.id;
  const setRole = useCallback((next: TOverviewRole) => {
    if (userId) setSavedRole(next);
  }, [userId, setSavedRole]);

  return { role, availableRoles, setRole, };
};

export default useOverviewRole;
