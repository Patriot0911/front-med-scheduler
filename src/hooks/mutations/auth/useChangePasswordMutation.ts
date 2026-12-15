import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AuthService from '@/lib/services/auth.service';
import { formErrorsMeta } from '@/lib/errors';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { IChangePasswordPayload } from '@/interfaces/auth/profile';

const useChangePasswordMutation = (onSuccess?: () => void, form?: IServerErrorsTarget) => {
  const { t, } = useTranslation('auth');

  return useMutation<boolean, Error, IChangePasswordPayload>({
    mutationFn: AuthService.changePassword,
    meta: formErrorsMeta(form),
    onSuccess: () => {
      toast.success(t('profile.password.changed'));
      onSuccess?.();
    },
  });
};

export default useChangePasswordMutation;
