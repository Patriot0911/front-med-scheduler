'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { semesterSchema, TSemesterForm } from './semester.scheme';
import type { ISemesterListItem, ISemesterPayload, ISemesterPreview, TAttachLessons } from '@/interfaces/dictionaries/semesters';
import type { ISemesterFormModalProps, ISemesterPeriod, ISemesterReviewState } from '@/interfaces/dictionaries/semester-modals';
import useSaveSemesterMutation from '@/hooks/mutations/semesters/useSaveSemesterMutation';
import usePreviewSemesterMutation from '@/hooks/mutations/semesters/usePreviewSemesterMutation';
import useSemestersDictionaryQuery from '@/hooks/queries/dictionaries/useSemestersDictionaryQuery';
import DictionaryModal from '@/components/modals/DictionaryModal';
import FormInput from '@/components/ui/FormInput';
import SemesterSaveReview from '@/components/dictionaries/semesters/SemesterSaveReview';
import SemesterRangeField from '@/components/dictionaries/semesters/SemesterRangeField';

const CLOSED_REVIEW: ISemesterReviewState = { isOpen: false, preview: null, payload: null, };

const toFormValues = (semester: ISemesterListItem | null, initialPeriod?: ISemesterPeriod): TSemesterForm => ({
  name: semester?.name ?? '',
  dateFrom: semester?.dateFrom ?? initialPeriod?.dateFrom ?? '',
  dateTo: semester?.dateTo ?? initialPeriod?.dateTo ?? '',
});

const needsReview = ({ overlaps, lessonsOutside, unassignedInside, }: ISemesterPreview) =>
  overlaps.length > 0 || lessonsOutside.count > 0 || unassignedInside.count > 0;

const SemesterFormModal = ({ isOpen, item, initialPeriod, onClose }: ISemesterFormModalProps) => {
  const { t, } = useTranslation('dictionaries');
  const [review, setReview] = useState<ISemesterReviewState>(CLOSED_REVIEW);
  const [reviewKey, setReviewKey] = useState(0);
  const [openCount, setOpenCount] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setReview(CLOSED_REVIEW);
      setOpenCount((count) => count + 1);
    }
  }
  const methods = useForm<TSemesterForm>({
    resolver: zodResolver(semesterSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(item, initialPeriod),
  });
  const { data: semesters, } = useSemestersDictionaryQuery(isOpen);
  const otherSemesters = useMemo(
    () => (semesters ?? []).filter((semester) => semester.id !== item?.id),
    [semesters, item],
  );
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
      methods.reset(toFormValues(item, initialPeriod));
      mutation.reset();
      previewMutation.reset();
    }
  }, [isOpen, item, initialPeriod]);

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
        <SemesterRangeField
          key={openCount}
          otherSemesters={otherSemesters}
          initialDay={item?.dateFrom ?? initialPeriod?.dateFrom}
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
