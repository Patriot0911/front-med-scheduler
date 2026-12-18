'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { LuLink, LuPencil } from 'react-icons/lu';
import type { ILinkedMaterialsSectionProps } from '@/interfaces/materials/components';
import useTargetMaterialsQuery from '@/hooks/queries/materials/useTargetMaterialsQuery';
import { getErrorMessage } from '@/lib/errors';
import DetailSection from '@/components/ui/DetailSection';
import IconButton from '@/components/ui/IconButton';
import Loading from '@/components/ui/Loading';
import MaterialsCompactList from '../MaterialsCompactList';
import RelatedMaterialsModal from '../RelatedMaterialsModal';

import styles from './styles.module.scss';

const LinkedMaterialsSection = ({ target, subject, canEdit, }: ILinkedMaterialsSectionProps) => {
  const { t, } = useTranslation('materials');
  const { data: materials, isLoading, error, } = useTargetMaterialsQuery(target);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const renderBody = () => {
    if (isLoading) return <Loading />;
    if (error && !materials) return <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>;
    if (!materials?.length) return <p className={styles.empty}>{t('related.empty')}</p>;
    return <MaterialsCompactList items={materials} />;
  };

  return (
    <DetailSection
      icon={<LuLink />}
      label={t('related.title')}
      actions={canEdit && (
        <IconButton aria-label={t('related.manage')} onClick={() => setIsModalOpen(true)}>
          <LuPencil />
        </IconButton>
      )}
    >
      {renderBody()}
      {canEdit && (
        <RelatedMaterialsModal
          target={target}
          subject={subject}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </DetailSection>
  );
};

export default LinkedMaterialsSection;
