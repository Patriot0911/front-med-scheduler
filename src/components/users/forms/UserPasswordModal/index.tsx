'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import type { IUserPasswordModalProps, TUserPasswordTab } from '@/interfaces/users/users';
import type { ITabItem } from '@/interfaces/ui/tabs';
import useSetUserPasswordMutation from '@/hooks/mutations/users/useSetUserPasswordMutation';
import useCreatePasswordResetTokenMutation from '@/hooks/mutations/users/useCreatePasswordResetTokenMutation';
import Modal from '@/components/ui/Modal';
import Tabs from '@/components/ui/Tabs';
import SetPasswordTab from './SetPasswordTab';
import ResetLinkTab from './ResetLinkTab';

import styles from './styles.module.scss';

const TABS: TUserPasswordTab[] = ['password', 'link'];

const UserPasswordModal = ({ isOpen, user, onClose, }: IUserPasswordModalProps) => {
  const { t, } = useTranslation('users');
  const [tab, setTab] = useState<TUserPasswordTab>('password');
  const setPasswordMutation = useSetUserPasswordMutation();
  const tokenMutation = useCreatePasswordResetTokenMutation();
  const { reset: resetSetPassword, } = setPasswordMutation;
  const { reset: resetToken, } = tokenMutation;
  const isPending = setPasswordMutation.isPending || tokenMutation.isPending;
  const tabs: ITabItem<TUserPasswordTab>[] = TABS.map((key) => ({ key, data: key, label: t(`passwordModal.tabs.${key}`), }));

  useEffect(() => {
    if (!isOpen) {
      resetSetPassword();
      resetToken();
    }
  }, [isOpen, resetSetPassword, resetToken]);

  const close = () => {
    setTab('password');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={close} size={'md'} isLoading={isPending}>
      <Modal.Header
        title={t('passwordModal.title')}
        description={t('passwordModal.description', { name: user?.fullName ?? '', })}
      />
      <Tabs<TUserPasswordTab>
        variant={'underline'}
        className={styles.tabs}
        items={tabs}
        value={tab}
        onChange={setTab}
      />
      <div hidden={tab !== 'password'}>
        <SetPasswordTab user={user} isOpen={isOpen} mutation={setPasswordMutation} onCancel={close} />
      </div>
      <div hidden={tab !== 'link'}>
        <ResetLinkTab user={user} mutation={tokenMutation} onCancel={close} />
      </div>
    </Modal>
  );
}

export default UserPasswordModal;
