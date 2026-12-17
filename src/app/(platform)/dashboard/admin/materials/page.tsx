import { Suspense } from 'react';
import AdminMaterialsSection from '@/components/materials/AdminMaterialsSection';
import { getServerTranslation } from '@/i18n/server';
import Heading from '@/components/ui/headings/Heading';
import Loading from '@/components/ui/Loading';

const AdminMaterialsPage = async () => {
  const t = await getServerTranslation('layout');

  return (
    <>
      <Heading level={1}>{t('pages.adminMaterials')}</Heading>
      <Suspense fallback={<Loading />}>
        <AdminMaterialsSection />
      </Suspense>
    </>
  );
}

export default AdminMaterialsPage;
