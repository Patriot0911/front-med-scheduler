import { useMutation } from '@tanstack/react-query';
import AuthService from '@/lib/services/auth.service';
import type { IResetPasswordPayload } from '@/interfaces/auth/reset-password';

/** Errors are shown by the page: an invalid link replaces the form */
const useResetPasswordMutation = () => (
  useMutation<boolean, Error, IResetPasswordPayload>({
    mutationFn: AuthService.resetPassword,
    meta: { errorsInForm: true, },
    gcTime: 0,
  })
);

export default useResetPasswordMutation;
