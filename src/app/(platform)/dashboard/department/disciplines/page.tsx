import { Suspense } from 'react';
import DepartmentDisciplinesSection from '@/components/department/DepartmentDisciplinesSection';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';

const DepartmentDisciplinesPage = async () => {
  const t = await getServerTranslation('layout');

  return (
    <>
      <Heading level={1}>{t('pages.disciplines')}</Heading>
      <Suspense fallback={<Loading />}>
        <DepartmentDisciplinesSection />
      </Suspense>
    </>
  );
}

export default DepartmentDisciplinesPage;
