'use client';

import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LuShieldAlert } from 'react-icons/lu';
import type { IMaterial } from '@/interfaces/materials/material';
import type { IMaterialFormModalProps } from '@/interfaces/materials/components';
import useSaveMaterialMutation from '@/hooks/mutations/materials/useSaveMaterialMutation';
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

const MaterialFormModal = ({ isOpen, onClose, source, item, link, }: IMaterialFormModalProps) => {
  const { t, } = useTranslation('materials');
  const methods = useForm<TMaterialForm>({
    resolver: zodResolver(materialSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(item),
  });

  const mutation = useSaveMaterialMutation(
    source,
    item,
    link,
    onClose,
    formErrorsTarget({
      methods,
      fieldLabels: {
        title: t('form.title'),
        url: t('form.url'),
        description: t('form.description'),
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
      title={item ? t('form.editTitle') : t('form.createTitle')}
      description={item ? t('form.editDescription') : t('form.createDescription')}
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
        label={t('form.title')}
        placeholder={t('form.titlePlaceholder')}
        maxLength={200}
        hideHintOnError
        required
      />
      <FormInput<TMaterialForm>
        name={'url'}
        inputMode={'url'}
        autoComplete={'off'}
        label={t('form.url')}
        placeholder={t('form.urlPlaceholder')}
        hideHintOnError
        required
      />
      <p className={styles.notice}>
        <LuShieldAlert className={styles['notice-icon']} aria-hidden />
        {t('form.urlHint')}
      </p>
      <FormTextarea<TMaterialForm>
        name={'description'}
        label={t('form.description')}
        placeholder={t('form.descriptionPlaceholder')}
        maxLength={2000}
        maxRows={8}
      />
    </DictionaryModal>
  );
}

export default MaterialFormModal;
