'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useRef } from 'react';
import type { ILogInModalProps } from '@/interfaces/auth/modal';
import { useForm } from 'react-hook-form';
import { LoadingStateVariantsMap, mutationToLoadingState } from '@/lib/loading-mappers';
import useLoginMutation from '@/hooks/mutations/auth/useLoginMutation';
import { AuthAddAccountButtonDictionary, AuthLoginButtonDictionary } from '@/configs/auth.dictionary';
import Modal from '@/components/ui/Modal';
import FormInput from '@/components/ui/FormInput';
import FormPasswordInput from '@/components/ui/FormPasswordInput';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, TLoginForm } from './auth.scheme';
import Button from '@/components/ui/Button';
import { formErrorsTarget } from '@/lib/errors';

import styles from './styles.module.scss'

const AuthModal = ({ onAuthenticated, mode = 'sign-in', defaultEmail, ...props }: ILogInModalProps) => {
  const { t, } = useTranslation('auth');
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAddingAccount = mode === 'add-account';
  const buttonDictionary = isAddingAccount ? AuthAddAccountButtonDictionary : AuthLoginButtonDictionary;
  const methods = useForm<TLoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });
  const loginMutation = useLoginMutation(isAddingAccount, formErrorsTarget({ methods, }));

  const loginHandler = (data: TLoginForm) => {
    loginMutation.mutate({
      email: data.email,
      password: data.password,
    });
  };

  useEffect(() => {
    if (!props.isOpen) {
      loginMutation.reset();
      methods.reset();
    } else if (defaultEmail) {
      methods.reset({ email: defaultEmail, password: '', });
    }
  }, [props.isOpen]);

  useEffect(() => {
    if (!props.isOpen) return;
    if (!loginMutation.isSuccess) return;

    fadeTimer.current = setTimeout(() => {
      props.onClose();
      if (loginMutation.data) onAuthenticated?.(loginMutation.data.user);
    }, 1500);

    return () => {
      if (fadeTimer.current) {
        clearTimeout(fadeTimer.current);
        fadeTimer.current = null;
      }
    };
  }, [loginMutation.isSuccess, props.isOpen]);

  return (
    <Modal {...props} isLoading={loginMutation.isPending}>
      <Modal.FormBody methods={methods} onSubmit={methods.handleSubmit(loginHandler)}>
        <Modal.Header
          title={isAddingAccount ? t('addAccount.title') : t('signIn.title')}
        />
        <Modal.Content>
          <FormInput<TLoginForm>
            name={'email'}
            label={t('fields.email')}
            placeholder={t('signIn.emailPlaceholder')}
            required
            autoComplete='email'
            disabled={loginMutation.isPending || loginMutation.isSuccess}
          />
          <FormPasswordInput<TLoginForm>
            name={'password'}
            label={t('fields.password')}
            placeholder={t('signIn.passwordPlaceholder')}
            required
            autoComplete='current-password'
            disabled={loginMutation.isPending || loginMutation.isSuccess}
          />
          <p className={styles['auth-description']}>
            {isAddingAccount
              ? t('addAccount.description')
              : t('signIn.description')}
          </p>
        </Modal.Content>
        <Modal.Footer>
          <Button
            type='submit'
            className='flex-1'
            disabled={!methods.formState.isValid || loginMutation.isPending || loginMutation.isSuccess}
            variant={LoadingStateVariantsMap[mutationToLoadingState(loginMutation)]}
          >
            {t(buttonDictionary[mutationToLoadingState(loginMutation)])}
          </Button>
        </Modal.Footer>
      </Modal.FormBody>
    </Modal>
  );
}

export default AuthModal;
