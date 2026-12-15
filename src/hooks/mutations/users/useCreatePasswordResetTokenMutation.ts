import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import UsersService from '@/lib/services/users.service';
import { getErrorMessage } from '@/lib/errors';
import type { IPasswordResetToken } from '@/interfaces/users/users';

const useCreatePasswordResetTokenMutation = () => (
  useMutation<IPasswordResetToken, Error, string>({
    mutationFn: UsersService.createPasswordResetToken,
    // the token must not outlive the modal in the mutation cache
    gcTime: 0,
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  })
);

export default useCreatePasswordResetTokenMutation;
