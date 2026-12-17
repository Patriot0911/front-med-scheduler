'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { LuLibrary, LuLink, LuPlus, LuUnlink } from 'react-icons/lu';
import type { IRelatedMaterialsProps } from '@/interfaces/materials/components';
import useTargetMaterialsQuery from '@/hooks/queries/materials/useTargetMaterialsQuery';
import useUnlinkMaterialMutation from '@/hooks/mutations/materials/useUnlinkMaterialMutation';
import { canUnlinkFrom } from '@/lib/materials';
import { getErrorMessage } from '@/lib/errors';
import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import MaterialItem from '../MaterialItem';
import MaterialFormModal from '../MaterialFormModal';
import MaterialsPickerModal from '../MaterialsPickerModal';

import styles from './styles.module.scss';

/** Materials linked to a discipline, lesson or meeting: create and link, link from the library, unlink */
const RelatedMaterials = ({ target, canEdit, }: IRelatedMaterialsProps) => {
  const { t, } = useTranslation('materials');
  const { data: materials, isLoading, error, } = useTargetMaterialsQuery(target);
  const unlinkMutation = useUnlinkMaterialMutation('teacher');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const renderBody = () => {
    if (isLoading) return <Loading />;
    if (error && !materials) return <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(error), })}</p>;
    if (!materials?.length) {
      return <p className={styles.empty}>{canEdit ? t('related.emptyEditable') : t('related.empty')}</p>;
    }
    return (
      <ul className={styles.list}>
        {materials.map((material) => (
          <MaterialItem
            key={material.id}
            item={material}
            actions={canEdit && canUnlinkFrom(material, target) && (
              <button
                type={'button'}
                className={styles.unlink}
                aria-label={t('unlinkAction')}
                title={t('unlinkAction')}
                disabled={unlinkMutation.isPending}
                onClick={() => unlinkMutation.mutate({ materialId: material.id, target, })}
              >
                <LuUnlink />
              </button>
            )}
          />
        ))}
      </ul>
    );
  };

  return (
    <div className={styles.related}>
      <div className={styles.header}>
        <span className={styles.title}>
          <LuLink aria-hidden />
          {t('related.title')}
        </span>
        {canEdit && (
          <div className={styles.buttons}>
            <Button size={'sm'} variant={'secondary'} leftIcon={<LuLibrary />} onClick={() => setIsPickerOpen(true)}>
              {t('related.fromLibrary')}
            </Button>
            <Button size={'sm'} leftIcon={<LuPlus />} onClick={() => setIsFormOpen(true)}>
              {t('related.createAndLink')}
            </Button>
          </div>
        )}
      </div>

      {renderBody()}

      {canEdit && (
        <>
          <MaterialFormModal
            source={'teacher'}
            item={null}
            link={target}
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
          />
          <MaterialsPickerModal target={target} isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} />
        </>
      )}
    </div>
  );
};

export default RelatedMaterials;
