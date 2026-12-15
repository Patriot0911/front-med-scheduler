'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FaUserGraduate } from 'react-icons/fa';
import type { TResetPasswordState } from '@/interfaces/auth/reset-password';
import { applyServerErrors, getErrorCode } from '@/lib/errors';
import { ErrorCode } from '@/interfaces/shared/error-code';
import FormError from '@/components/ui/FormError';
import useResetPasswordMutation from '@/hooks/mutations/auth/useResetPasswordMutation';
import FormPasswordInput from '@/components/ui/FormPasswordInput';
import Button from '@/components/ui/Button';
import AuthModal from '@/components/auth/AuthModal';
import { resetPasswordSchema, TResetPasswordForm } from './reset-password.scheme';

import styles from './styles.module.scss';

const RESET_PASSWORD_PATH = '/reset-password';
const DASHBOARD_PATH = '/dashboard';

const DEFAULT_VALUES: TResetPasswordForm = {
  newPassword: '',
  confirmPassword: '',
};

/**
 * The token is read from the link once and kept only in local state; the address bar is cleared
 * right away, so it does not stay in history or leak through the Referer.
 */
const ResetPasswordForm = () => {
  const { t, } = useTranslation('auth');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState(() => searchParams.get('token'));
  const [state, setState] = useState<TResetPasswordState>(token ? 'form' : 'invalid');
  const [isShownAuthModal, setIsShownAuthModal] = useState(false);
  const mutation = useResetPasswordMutation();
  const methods = useForm<TResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onTouched',
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(null, '', RESET_PASSWORD_PATH);
    }
  }, []);

  const submit = ({ newPassword, }: TResetPasswordForm) => {
    if (!token) return;
    mutation.mutate({ token, newPassword, }, {
      onSuccess: () => {
        setToken(null);
        setState('success');
        methods.reset(DEFAULT_VALUES);
        mutation.reset();
      },
      onError: (mutationError) => {
        if (getErrorCode(mutationError) === ErrorCode.ResetTokenInvalid) {
          setToken(null);
          setState('invalid');
          methods.reset(DEFAULT_VALUES);
          mutation.reset();
          return;
        }
        applyServerErrors({ methods, }, mutationError);
      },
    });
  };

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>{t('resetPassword.title')}</h1>

      {state === 'form' && (
        <FormProvider {...methods}>
          <form className={styles.form} onSubmit={methods.handleSubmit(submit)} noValidate>
            <p className={styles.description}>{t('resetPassword.description')}</p>
            <FormPasswordInput<TResetPasswordForm>
              name={'newPassword'}
              label={t('resetPassword.newPassword')}
              hint={t('resetPassword.newPasswordHint')}
              autoComplete={'new-password'}
              disabled={mutation.isPending}
              required
            />
            <FormPasswordInput<TResetPasswordForm>
              name={'confirmPassword'}
              label={t('resetPassword.confirmPassword')}
              autoComplete={'new-password'}
              disabled={mutation.isPending}
              required
            />
            <FormError />
            <Button type={'submit'} disabled={mutation.isPending} isLoading={mutation.isPending}>
              {t('resetPassword.submit')}
            </Button>
          </form>
        </FormProvider>
      )}

      {state === 'invalid' && (
        <p className={styles.error} role={'alert'}>{t('resetPassword.invalidLink')}</p>
      )}

      {state === 'success' && (
        <>
          <p className={styles.success} role={'status'}>{t('resetPassword.success')}</p>
          <Button leftIcon={<FaUserGraduate />} onClick={() => setIsShownAuthModal(true)}>
            {t('resetPassword.signIn')}
          </Button>
        </>
      )}

      <AuthModal
        isOpen={isShownAuthModal}
        onClose={() => setIsShownAuthModal(false)}
        onAuthenticated={() => router.push(DASHBOARD_PATH)}
      />
    </section>
  );
}

export default ResetPasswordForm;
