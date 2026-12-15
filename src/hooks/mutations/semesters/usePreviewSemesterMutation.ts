import { useMutation } from '@tanstack/react-query';
import type { FieldValues } from 'react-hook-form';
import SemestersService from '@/lib/services/semesters.service';
import { formErrorsMeta, formErrorsTarget } from '@/lib/errors';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';

const usePreviewSemesterMutation = <TForm extends FieldValues>(form?: IServerErrorsTarget<TForm>) => {
  return useMutation({
    mutationFn: SemestersService.preview,
    meta: formErrorsMeta(form && formErrorsTarget(form)),
  });
};

export default usePreviewSemesterMutation;
