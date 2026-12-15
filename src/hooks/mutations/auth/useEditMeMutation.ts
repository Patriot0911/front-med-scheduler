import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AuthService, { AuthQueryKey } from '@/lib/services/auth.service';
import { UsersQueryKey } from '@/lib/services/users.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import { formErrorsMeta } from '@/lib/errors';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { IAuthMeResponse } from '@/interfaces/auth/me';
import { IEditMePayload } from '@/interfaces/auth/profile';

const useEditMeMutation = (onSuccess?: (data: IAuthMeResponse) => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('auth');
  const queryClient = useQueryClient();

  return useMutation<IAuthMeResponse, Error, IEditMePayload>({
    mutationFn: AuthService.editMe,
    meta: formErrorsMeta(form),
    onSuccess: async (data) => {
      queryClient.setQueryData([AuthQueryKey.Me], data);
      // the name is also shown in the users table and the teachers lists
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [UsersQueryKey.UsersList], }),
        queryClient.invalidateQueries({ queryKey: [DictionaryQueryKey.Teachers], }),
      ]);
      toast.success(t('profile.personal.updated'));
      onSuccess?.(data);
    },
  });
};

export default useEditMeMutation;
