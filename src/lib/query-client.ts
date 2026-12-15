import { MutationCache, QueryClient, } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getGlobalI18n } from '@/i18n/client/i18nRef';
import type { IMutationMeta } from '@/interfaces/shared/server-errors';
import { applyServerErrors, getErrorMessage } from './errors';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: IMutationMeta;
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      const { form, errorsInForm, } = mutation.meta ?? {};
      if (form) applyServerErrors(form, error);
      if (form || errorsInForm) {
        toast.error(getGlobalI18n().t('errors:form.failed'));
        return;
      }
      toast.error(getErrorMessage(error));
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});
