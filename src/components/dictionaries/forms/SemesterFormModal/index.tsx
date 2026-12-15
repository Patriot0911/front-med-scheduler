'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { semesterSchema, TSemesterForm } from './semester.scheme';
import type { ISemesterListItem, ISemesterPayload, ISemesterPreview, TAttachLessons } from '@/interfaces/dictionaries/semesters';
import type { ISemesterReviewState } from '@/interfaces/dictionaries/semester-modals';
import type { IDictionaryFormModalProps } from '@/interfaces/dictionaries/tables';
import useSaveSemesterMutation from '@/hooks/mutations/semesters/useSaveSemesterMutation';
import usePreviewSemesterMutation from '@/hooks/mutations/semesters/usePreviewSemesterMutation';
import DictionaryModal from '@/components/modals/DictionaryModal';
import FormInput from '@/components/ui/FormInput';
import SemesterSaveReview from '@/components/dictionaries/semesters/SemesterSaveReview';

const CLOSED_REVIEW: ISemesterReviewState = { isOpen: false, preview: null, payload: null, };

const toFormValues = (semester: ISemesterListItem | null): TSemesterForm => ({
  name: semester?.name ?? '',
  dateFrom: semester?.dateFrom ?? '',
  dateTo: semester?.dateTo ?? '',
});

const needsReview = ({ overlaps, lessonsOutside, unassignedInside, }: ISemesterPreview) =>
  overlaps.length > 0 || lessonsOutside.count > 0 || unassignedInside.count > 0;

const SemesterFormModal = ({ isOpen, item, onClose }: IDictionaryFormModalProps<ISemesterListItem>) => {
  const { t, } = useTranslation('dictionaries');
  const [review, setReview] = useState<ISemesterReviewState>(CLOSED_REVIEW);
  const [reviewKey, setReviewKey] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setReview(CLOSED_REVIEW);
  }
  const methods = useForm<TSemesterForm>({
    resolver: zodResolver(semesterSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(item),
  });
  const form = {
    methods,
    fieldLabels: { name: t('fields.name'), dateFrom: t('semesters.form.dateFrom'), dateTo: t('semesters.form.dateTo'), },
  };

  const closeReview = () => setReview((prev) => ({ ...prev, isOpen: false, }));
  const mutation = useSaveSemesterMutation(() => {
    closeReview();
    onClose();
  }, form);
  const previewMutation = usePreviewSemesterMutation(form);

  useEffect(() => {
    if (isOpen) {
      methods.reset(toFormValues(item));
      mutation.reset();
      previewMutation.reset();
    }
  }, [isOpen, item]);

  const save = (payload: ISemesterPayload, attachLessons?: TAttachLessons) => {
    mutation.mutate(
      { semesterId: item?.id, payload: attachLessons ? { ...payload, attachLessons, } : payload, },
      // the error goes to the form under the review
      { onError: closeReview, },
    );
  };

  const submit = (data: TSemesterForm) => {
    const payload: ISemesterPayload = { name: data.name.trim(), dateFrom: data.dateFrom, dateTo: data.dateTo, };
    if (item && item.dateFrom === payload.dateFrom && item.dateTo === payload.dateTo) {
      save(payload);
      return;
    }
    previewMutation.mutate(
      { ...(item ? { semesterId: item.id, } : {}), dateFrom: payload.dateFrom, dateTo: payload.dateTo, },
      {
        onSuccess: (preview) => {
          if (!needsReview(preview)) {
            save(payload);
            return;
          }
          setReviewKey((key) => key + 1);
          setReview({ isOpen: true, preview, payload, });
        },
      },
    );
  };

  return (
    <>
      <DictionaryModal
        isOpen={isOpen}
        onClose={onClose}
        title={item ? t('semesters.form.editTitle') : t('semesters.form.createTitle')}
        description={item ? t('semesters.form.editDescription') : t('semesters.form.createDescription')}
        methods={methods}
        onSubmit={submit}
        isPending={previewMutation.isPending || (mutation.isPending && !review.isOpen)}
        isEdit={!!item}
      >
        <FormInput<TSemesterForm>
          name={'name'}
          label={t('fields.name')}
          placeholder={t('semesters.form.namePlaceholder')}
          required
        />
        <FormInput<TSemesterForm>
          name={'dateFrom'}
          label={t('semesters.form.dateFrom')}
          type={'date'}
          required
        />
        <FormInput<TSemesterForm>
          name={'dateTo'}
          label={t('semesters.form.dateTo')}
          type={'date'}
          required
        />
      </DictionaryModal>

      <SemesterSaveReview
        key={reviewKey}
        isOpen={review.isOpen}
        onClose={closeReview}
        preview={review.preview}
        isPending={mutation.isPending}
        onConfirm={(attachLessons) => review.payload && save(review.payload, attachLessons)}
      />
    </>
  );
}

export default SemesterFormModal;
