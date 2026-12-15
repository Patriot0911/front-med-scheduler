'use client';

import type { TAttachLessons } from '@/interfaces/dictionaries/semesters';
import type { ISemesterBoundaryReviewProps } from '@/interfaces/dictionaries/semester-editor';
import useSaveSemesterMutation from '@/hooks/mutations/semesters/useSaveSemesterMutation';
import useUpdateSemesterPeriodsMutation from '@/hooks/mutations/semesters/useUpdateSemesterPeriodsMutation';
import SemesterSaveReview from '../SemesterSaveReview';

/** One semester goes through `PUT /semesters/:id` with the attach choice; a shared boundary — `PUT /semesters/periods` */
const SemesterBoundaryReview = ({
  isOpen,
  reviewKey,
  changes,
  items,
  preview,
  onCancel,
  onSaved,
}: ISemesterBoundaryReviewProps) => {
  const saveMutation = useSaveSemesterMutation(onSaved);
  const periodsMutation = useUpdateSemesterPeriodsMutation(onSaved);
  const isShared = items.length > 1;

  const confirm = (attachLessons?: TAttachLessons) => {
    if (isShared) {
      periodsMutation.mutate(items, { onError: onCancel, });
      return;
    }
    const [item] = items;
    const change = changes.find(({ id, }) => id === item?.id);
    if (!item || !change) return;
    saveMutation.mutate(
      {
        semesterId: item.id,
        payload: {
          name: change.name,
          dateFrom: item.dateFrom,
          dateTo: item.dateTo,
          ...(attachLessons ? { attachLessons, } : {}),
        },
      },
      { onError: onCancel, },
    );
  };

  return (
    <SemesterSaveReview
      key={reviewKey}
      isOpen={isOpen}
      onClose={onCancel}
      preview={preview}
      changes={changes}
      canAttach={!isShared}
      isPending={saveMutation.isPending || periodsMutation.isPending}
      onConfirm={confirm}
    />
  );
};

export default SemesterBoundaryReview;
