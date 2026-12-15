'use client';

import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { IUserSetPasswordTabProps } from '@/interfaces/users/users';
import { applyServerErrors } from '@/lib/errors';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import PasswordGeneratorField from '../../PasswordGeneratorField';
import { TUserPasswordForm, userPasswordSchema } from '../user-password.scheme';

import styles from '../styles.module.scss';

const DEFAULT_VALUES: TUserPasswordForm = { password: '', };

const SetPasswordTab = ({ user, isOpen, mutation, onCancel, }: IUserSetPasswordTabProps) => {
  const { t, } = useTranslation(['users', 'common']);
  const methods = useForm<TUserPasswordForm>({
    resolver: zodResolver(userPasswordSchema),
    mode: 'onTouched',
    defaultValues: DEFAULT_VALUES,
  });
  const { isDirty, } = methods.formState;

  useEffect(() => {
    if (!isOpen) {
      methods.reset(DEFAULT_VALUES);
    }
  }, [isOpen, methods]);

  const submit = ({ password, }: TUserPasswordForm) => {
    if (!user) return;
    mutation.mutate(
      { userId: user.id, payload: { password, }, },
      {
        // keeps the saved password on screen to copy, but disables saving it again
        onSuccess: () => methods.reset({ password, }),
        onError: (error) => applyServerErrors({ methods, }, error),
      }
    );
  };

  return (
    <Modal.FormBody methods={methods} onSubmit={methods.handleSubmit(submit)}>
      <Modal.Content>
        <p className={styles.description}>{t('passwordModal.password.description')}</p>
        <PasswordGeneratorField<TUserPasswordForm>
          name={'password'}
          label={t('passwordModal.password.label')}
          hint={t('passwordModal.password.hint')}
          disabled={mutation.isPending}
          required
        />
        <p className={styles.warning} role={'note'}>{t('passwordModal.password.sessionsWarning')}</p>
      </Modal.Content>
      <Modal.Footer>
        <Button variant={'secondary'} className={'flex-1'} disabled={mutation.isPending} onClick={onCancel}>
          {t('common:actions.close')}
        </Button>
        <Button
          type={'submit'}
          className={'flex-1'}
          disabled={mutation.isPending || !isDirty}
          isLoading={mutation.isPending}
        >
          {t('passwordModal.password.submit')}
        </Button>
      </Modal.Footer>
    </Modal.FormBody>
  );
}

export default SetPasswordTab;
