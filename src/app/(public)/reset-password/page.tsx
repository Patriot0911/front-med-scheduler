import { Suspense } from 'react';
import type { Metadata } from 'next';
import ResetPasswordForm from '@/components/auth/ResetPasswordForm';
import Loading from '@/components/ui/Loading';
import { getServerTranslation } from '@/i18n/server';

import styles from '../styles.module.scss';

export const generateMetadata = async (): Promise<Metadata> => {
  const [tAuth, tPublic] = await Promise.all([getServerTranslation('auth'), getServerTranslation('public')]);
  return {
    title: `${tAuth('resetPassword.title')} · ${tPublic('title')}`,
    referrer: 'no-referrer',
    robots: { index: false, follow: false, },
  };
};

const ResetPasswordPage = () => {
  return (
    <main className={styles.page}>
      <Suspense fallback={<Loading />}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
};

export default ResetPasswordPage;
