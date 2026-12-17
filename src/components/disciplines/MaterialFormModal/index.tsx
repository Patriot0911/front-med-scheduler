'use client';

import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LuShieldAlert } from 'react-icons/lu';
import type { IMaterial } from '@/interfaces/disciplines/material';
import type { IMaterialFormModalProps } from '@/interfaces/disciplines/components';
import useSaveMaterialMutation from '@/hooks/mutations/disciplines/useSaveMaterialMutation';
import { formErrorsTarget } from '@/lib/errors';
import DictionaryModal from '@/components/modals/DictionaryModal';
import FormInput from '@/components/ui/FormInput';
import FormTextarea from '@/components/ui/FormTextarea';
import { materialSchema, type TMaterialForm } from './material.scheme';

import styles from './styles.module.scss';

const toFormValues = (material: IMaterial | null): TMaterialForm => ({
  title: material?.title ?? '',
  url: material?.url ?? '',
  description: material?.description ?? '',
});

const MaterialFormModal = ({ isOpen, onClose, source, disciplineId, item, }: IMaterialFormModalProps) => {
  const { t, } = useTranslation('disciplines');
  const methods = useForm<TMaterialForm>({
    resolver: zodResolver(materialSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(item),
  });

  const mutation = useSaveMaterialMutation(
    source,
    disciplineId,
    item,
    onClose,
    formErrorsTarget({
      methods,
      fieldLabels: {
        title: t('materials.form.title'),
        url: t('materials.form.url'),
        description: t('materials.form.description'),
      },
    }),
  );

  const { reset: resetMutation, } = mutation;
  useEffect(() => {
    if (isOpen) {
      methods.reset(toFormValues(item));
      resetMutation();
    }
  }, [isOpen, item, methods, resetMutation]);

  return (
    <DictionaryModal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? t('materials.form.editTitle') : t('materials.form.createTitle')}
      description={item ? t('materials.form.editDescription') : t('materials.form.createDescription')}
      methods={methods}
      onSubmit={(data: TMaterialForm) => mutation.mutate({
        title: data.title,
        url: data.url,
        description: data.description || null,
      })}
      isPending={mutation.isPending}
      isEdit={!!item}
    >
      <FormInput<TMaterialForm>
        name={'title'}
        label={t('materials.form.title')}
        placeholder={t('materials.form.titlePlaceholder')}
        maxLength={200}
        hideHintOnError
        required
      />
      <FormInput<TMaterialForm>
        name={'url'}
        inputMode={'url'}
        autoComplete={'off'}
        label={t('materials.form.url')}
        placeholder={t('materials.form.urlPlaceholder')}
        hideHintOnError
        required
      />
      <p className={styles.notice}>
        <LuShieldAlert className={styles['notice-icon']} aria-hidden />
        {t('materials.form.urlHint')}
      </p>
      <FormTextarea<TMaterialForm>
        name={'description'}
        label={t('materials.form.description')}
        placeholder={t('materials.form.descriptionPlaceholder')}
        maxLength={2000}
        maxRows={8}
      />
    </DictionaryModal>
  );
}

export default MaterialFormModal;
