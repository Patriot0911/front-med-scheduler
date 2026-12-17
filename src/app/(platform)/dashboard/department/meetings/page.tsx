import { Suspense } from 'react';
import DepartmentMeetingsSection from '@/components/department/DepartmentMeetingsSection';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';

const DepartmentMeetingsPage = async () => {
  const t = await getServerTranslation('layout');

  return (
    <>
      <Heading level={1}>{t('pages.departmentMeetings')}</Heading>
      <Suspense fallback={<Loading />}>
        <DepartmentMeetingsSection />
      </Suspense>
    </>
  );
}

export default DepartmentMeetingsPage;
