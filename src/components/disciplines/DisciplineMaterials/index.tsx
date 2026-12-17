'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { LuLink, LuPlus } from 'react-icons/lu';
import type { IMaterial } from '@/interfaces/disciplines/material';
import type { IDisciplineMaterialsProps } from '@/interfaces/disciplines/components';
import useDisciplineMaterialsQuery from '@/hooks/queries/disciplines/useDisciplineMaterialsQuery';
import useDeleteMaterialMutation from '@/hooks/mutations/disciplines/useDeleteMaterialMutation';
import { MAX_DISCIPLINE_MATERIALS } from '@/lib/disciplines';
import { getErrorMessage } from '@/lib/errors';
import { mutationToLoadingState } from '@/lib/loading-mappers';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';
import ConfirmModal from '@/components/modals/ConfirmModal';
import MaterialFormModal from '../MaterialFormModal';
import MaterialItem from '../MaterialItem';

import styles from './styles.module.scss';

type TMaterialState = { isOpen: boolean; item: IMaterial | null };

/** Materials of one discipline with add / edit / delete; shared by the teachers' page, the head's page and the admin panel */
const DisciplineMaterials = ({ source, disciplineId, canAdd, }: IDisciplineMaterialsProps) => {
  const { t, } = useTranslation('disciplines');
  const { data: materials, isLoading, error, } = useDisciplineMaterialsQuery(source, disciplineId);

  // kept after closing so the modals keep their content during the exit animation
  const [form, setForm] = useState<TMaterialState>({ isOpen: false, item: null, });
  const [toDelete, setToDelete] = useState<TMaterialState>({ isOpen: false, item: null, });
  const closeDelete = () => setToDelete((prev) => ({ ...prev, isOpen: false, }));
  const deleteMutation = useDeleteMaterialMutation(source, closeDelete);

  const count = materials?.length ?? 0;
  const isLimitReached = count >= MAX_DISCIPLINE_MATERIALS;

  const openCreate = () => setForm({ isOpen: true, item: null, });

  const renderBody = () => {
    if (isLoading) return <Loading />;

    if (error && !materials) {
      return <p className={styles.error}>{t('materials.loadFailed', { error: getErrorMessage(error), })}</p>;
    }

    if (!count) {
      return (
        <EmptyState
          icon={<LuLink />}
          title={t('materials.emptyTitle')}
          description={canAdd ? t('materials.emptyDescription') : t('materials.emptyReadOnly')}
        />
      );
    }

    return (
      <ul className={styles.list}>
        {materials?.map((material) => (
          <MaterialItem
            key={material.id}
            item={material}
            onEdit={(item) => setForm({ isOpen: true, item, })}
            onDelete={(item) => {
              deleteMutation.reset();
              setToDelete({ isOpen: true, item, });
            }}
          />
        ))}
      </ul>
    );
  };

  return (
    <div className={styles.materials}>
      <div className={styles.header}>
        <span className={styles.count}>
          {t('materials.count', { count, max: MAX_DISCIPLINE_MATERIALS, })}
        </span>
        {canAdd && (
          <Button
            leftIcon={<LuPlus />}
            onClick={openCreate}
            disabled={isLoading || !!error || isLimitReached}
            title={isLimitReached ? t('materials.limitReached', { max: MAX_DISCIPLINE_MATERIALS, }) : undefined}
          >
            {t('materials.add')}
          </Button>
        )}
      </div>

      {canAdd && isLimitReached && (
        <p className={styles.limit}>{t('materials.limitReached', { max: MAX_DISCIPLINE_MATERIALS, })}</p>
      )}

      {renderBody()}

      <MaterialFormModal
        source={source}
        disciplineId={disciplineId}
        isOpen={form.isOpen}
        item={form.item}
        onClose={() => setForm((prev) => ({ ...prev, isOpen: false, }))}
      />

      <ConfirmModal
        isOpen={toDelete.isOpen}
        onClose={closeDelete}
        onConfirm={() => toDelete.item && deleteMutation.mutate(toDelete.item)}
        requestState={mutationToLoadingState(deleteMutation)}
        description={toDelete.item ? t('materials.confirmDelete', { title: toDelete.item.title, }) : undefined}
      />
    </div>
  );
};

export default DisciplineMaterials;
