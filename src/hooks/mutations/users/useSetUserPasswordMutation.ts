import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import UsersService from '@/lib/services/users.service';
import type { ISetUserPasswordVariables } from '@/interfaces/users/users';

const useSetUserPasswordMutation = (onSuccess?: () => void) => {
  const { t, } = useTranslation('users');

  return useMutation<boolean, Error, ISetUserPasswordVariables>({
    mutationFn: ({ userId, payload, }) => UsersService.setPassword(userId, payload),
    meta: { errorsInForm: true, },
    // the password must not outlive the modal in the mutation cache
    gcTime: 0,
    onSuccess: () => {
      toast.success(t('passwordModal.password.saved'));
      onSuccess?.();
    },
  });
};

export default useSetUserPasswordMutation;
