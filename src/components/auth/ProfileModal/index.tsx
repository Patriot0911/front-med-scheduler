'use client';

import { useTranslation } from 'react-i18next';
import { useCallback, useState } from 'react';
import { motion, Variants } from 'framer-motion';
import { LuLogOut } from 'react-icons/lu';
import { IProfileModalProps, TProfileTab } from '@/interfaces/auth/profile';
import { ITabItem } from '@/interfaces/ui/tabs';
import { LoadingState } from '@/lib/loading-mappers';
import useLogoutMutation from '@/hooks/mutations/auth/useLogoutMutation';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import ConfirmModal from '@/components/modals/ConfirmModal';
import ProfileSummary from './ProfileSummary';
import PersonalDataTab from './PersonalDataTab';
import PasswordTab from './PasswordTab';
import AccountsTab from './AccountsTab';

import styles from './styles.module.scss';

const TABS: TProfileTab[] = ['profile', 'password', 'accounts'];

// the panel leaves instantly and the next one slides in from its side (`custom`: -1 left, 1 right)
const PANEL_VARIANTS: Variants = {
  hidden: (side: number) => ({
    opacity: 0,
    x: side * 24,
    transition: { duration: 0, },
    transitionEnd: { display: 'none', },
  }),
  shown: {
    display: 'block',
    opacity: 1,
    x: 0,
    transition: { duration: 0.22, ease: 'easeOut', },
  },
};

/**
 * All tabs stay mounted (inactive ones are hidden), so switching tabs keeps unsaved input;
 * closing with unsaved input in any tab asks to discard it.
 * Remount it per opening (key), so every opening starts clean.
 */
const ProfileModal = ({ isOpen, onClose, }: IProfileModalProps) => {
  const { t, } = useTranslation('auth');
  const [tab, setTab] = useState<TProfileTab>('profile');
  const [dirtyTabs, setDirtyTabs] = useState<Record<TProfileTab, boolean>>({ profile: false, password: false, accounts: false, });
  const [discardAction, setDiscardAction] = useState<(() => void) | null>(null);
  const logoutMutation = useLogoutMutation();
  const hasUnsavedChanges = dirtyTabs.profile || dirtyTabs.password;

  const onProfileDirtyChange = useCallback((isDirty: boolean) => (
    setDirtyTabs((prev) => ({ ...prev, profile: isDirty, }))
  ), []);
  const onPasswordDirtyChange = useCallback((isDirty: boolean) => (
    setDirtyTabs((prev) => ({ ...prev, password: isDirty, }))
  ), []);

  const confirmDiscard = (action: () => void) => {
    if (hasUnsavedChanges) {
      setDiscardAction(() => action);
      return;
    }
    action();
  };
  const requestClose = () => confirmDiscard(onClose);
  const tabs: ITabItem<TProfileTab>[] = TABS.map((key) => ({ key, data: key, label: t(`profile.tabs.${key}`), }));

  const logoutButton = (
    <Button
      variant={'ghost'}
      leftIcon={<LuLogOut />}
      className={styles.logout}
      aria-label={t('profile.logOut')}
      disabled={logoutMutation.isPending}
      onClick={() => logoutMutation.mutate(undefined, { onSuccess: onClose, })}
    >
      <span className={styles['logout-label']}>{t('profile.logOut')}</span>
    </Button>
  );

  return (
    <>
      <Modal isOpen={isOpen} onClose={requestClose} size={'md'} isLoading={logoutMutation.isPending}>
        <Modal.Header title={t('profile.title')} />
        <ProfileSummary />
        <Tabs<TProfileTab>
          variant={'underline'}
          className={styles.tabs}
          items={tabs}
          value={tab}
          onChange={setTab}
          renderItem={(item) => (
            <>
              {item.label}
              {dirtyTabs[item.data] && <span className={styles['dirty-dot']} aria-label={t('profile.unsavedChanges')} />}
            </>
          )}
        />
        <motion.div
          custom={-1}
          variants={PANEL_VARIANTS}
          initial={false}
          animate={tab === 'profile' ? 'shown' : 'hidden'}
        >
          <PersonalDataTab
            onDirtyChange={onProfileDirtyChange}
            onCancel={requestClose}
            footerStart={logoutButton}
          />
        </motion.div>
        <motion.div
          custom={1}
          variants={PANEL_VARIANTS}
          initial={false}
          animate={tab === 'password' ? 'shown' : 'hidden'}
        >
          <PasswordTab
            onDirtyChange={onPasswordDirtyChange}
            onCancel={requestClose}
            footerStart={logoutButton}
          />
        </motion.div>
        <motion.div
          custom={1}
          variants={PANEL_VARIANTS}
          initial={false}
          animate={tab === 'accounts' ? 'shown' : 'hidden'}
        >
          <AccountsTab isOpen={tab === 'accounts'} onCancel={requestClose} confirmLeave={confirmDiscard} />
        </motion.div>
      </Modal>

      <ConfirmModal
        isOpen={!!discardAction}
        onClose={() => setDiscardAction(null)}
        onConfirm={() => {
          discardAction?.();
          setDiscardAction(null);
        }}
        requestState={LoadingState.Ide}
        description={t('profile.confirmDiscard')}
      />
    </>
  );
}

export default ProfileModal;
