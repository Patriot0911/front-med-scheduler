'use client';

import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { lessonTypeSchema, type TLessonTypeForm } from './lesson-type.scheme';
import type { ILessonTypeListItem } from '@/interfaces/dictionaries/lesson-types';
import type { IDictionaryFormModalProps } from '@/interfaces/dictionaries/tables';
import useSaveLessonTypeMutation from '@/hooks/mutations/lesson-types/useSaveLessonTypeMutation';
import { formErrorsTarget } from '@/lib/errors';
import DictionaryModal from '@/components/modals/DictionaryModal';
import FormInput from '@/components/ui/FormInput';

const LessonTypeFormModal = ({ isOpen, item, onClose, }: IDictionaryFormModalProps<ILessonTypeListItem>) => {
  const { t, } = useTranslation('dictionaries');
  const methods = useForm<TLessonTypeForm>({
    resolver: zodResolver(lessonTypeSchema),
    mode: 'onTouched',
    defaultValues: { name: item?.name ?? '', },
  });

  const mutation = useSaveLessonTypeMutation(
    item?.id ?? null,
    onClose,
    formErrorsTarget({ methods, fieldLabels: { name: t('fields.name'), }, }),
  );

  const { reset: resetMutation, } = mutation;
  useEffect(() => {
    if (isOpen) {
      methods.reset({ name: item?.name ?? '', });
      resetMutation();
    }
  }, [isOpen, item, methods, resetMutation]);

  return (
    <DictionaryModal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? t('lessonTypes.form.editTitle') : t('lessonTypes.form.createTitle')}
      description={item ? t('lessonTypes.form.editDescription') : t('lessonTypes.form.createDescription')}
      methods={methods}
      onSubmit={(data: TLessonTypeForm) => mutation.mutate({ name: data.name, })}
      isPending={mutation.isPending}
      isEdit={!!item}
    >
      <FormInput<TLessonTypeForm>
        name={'name'}
        label={t('fields.name')}
        placeholder={t('lessonTypes.form.namePlaceholder')}
        required
      />
    </DictionaryModal>
  );
}

export default LessonTypeFormModal;
