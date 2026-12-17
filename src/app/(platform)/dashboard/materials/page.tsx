import { Suspense } from 'react';
import MaterialsSection from '@/components/materials/MaterialsSection';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';

const MaterialsPage = async () => {
  const t = await getServerTranslation('layout');

  return (
    <>
      <Heading level={1}>{t('pages.materials')}</Heading>
      <Suspense fallback={<Loading />}>
        <MaterialsSection />
      </Suspense>
    </>
  );
}

export default MaterialsPage;
