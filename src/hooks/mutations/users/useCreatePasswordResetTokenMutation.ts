import { useMutation } from '@tanstack/react-query';
import UsersService from '@/lib/services/users.service';
import type { IPasswordResetToken } from '@/interfaces/users/users';

const useCreatePasswordResetTokenMutation = () => (
  useMutation<IPasswordResetToken, Error, string>({
    mutationFn: UsersService.createPasswordResetToken,
    // the token must not outlive the modal in the mutation cache
    gcTime: 0,
  })
);

export default useCreatePasswordResetTokenMutation;
