import { Suspense } from 'react';
import DepartmentScheduleSection from '@/components/department/DepartmentScheduleSection';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';

const DepartmentSchedulePage = async () => {
  const t = await getServerTranslation('layout');

  return (
    <>
      <Heading level={1}>{t('pages.departmentSchedule')}</Heading>
      <Suspense fallback={<Loading />}>
        <DepartmentScheduleSection />
      </Suspense>
    </>
  );
}

export default DepartmentSchedulePage;
