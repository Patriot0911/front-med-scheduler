import { useMutation } from '@tanstack/react-query';
import AuthService from '@/lib/services/auth.service';
import type { IResetPasswordPayload } from '@/interfaces/auth/reset-password';

/** Errors are shown by the page itself: the texts depend on the status code */
const useResetPasswordMutation = () => (
  useMutation<boolean, Error, IResetPasswordPayload>({
    mutationFn: AuthService.resetPassword,
    gcTime: 0,
  })
);

export default useResetPasswordMutation;
