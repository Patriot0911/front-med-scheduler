import { Suspense } from 'react';
import AdminMeetingsSection from '@/components/meetings/AdminMeetingsSection';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';

const AdminMeetingsPage = async () => {
  const t = await getServerTranslation('layout');

  return (
    <>
      <Heading level={1}>{t('pages.adminMeetings')}</Heading>
      <Suspense fallback={<Loading />}>
        <AdminMeetingsSection />
      </Suspense>
    </>
  );
}

export default AdminMeetingsPage;
