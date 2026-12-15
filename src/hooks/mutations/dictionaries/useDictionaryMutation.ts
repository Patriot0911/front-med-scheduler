import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import type { FieldValues } from 'react-hook-form';
import { formErrorsMeta, formErrorsTarget } from '@/lib/errors';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';

interface IUseDictionaryMutationOptions<TVariables, TForm extends FieldValues = FieldValues> {
  mutationFn: (variables: TVariables) => Promise<unknown>;
  /** Query keys to refetch on success: the table list and the `/dictionaries/*` labels built from it. */
  invalidateKeys: string[];
  successMessage: string;
  onSuccess?: () => void;
  form?: IServerErrorsTarget<TForm>;
};

/** Create / edit / delete in a dictionary: refetches dependent queries and reports success with a toast. */
const useDictionaryMutation = <TVariables, TForm extends FieldValues = FieldValues>({
  mutationFn,
  invalidateKeys,
  successMessage,
  onSuccess,
  form,
}: IUseDictionaryMutationOptions<TVariables, TForm>) => {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, TVariables>({
    mutationFn,
    meta: formErrorsMeta(form && formErrorsTarget(form)),
    onSuccess: async () => {
      await Promise.all(
        invalidateKeys.map((key) => queryClient.invalidateQueries({ queryKey: [key], }))
      );
      toast.success(successMessage);
      onSuccess?.();
    },
  });
};

export default useDictionaryMutation;
