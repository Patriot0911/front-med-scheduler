import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MEETINGS_SERVICES } from '@/lib/meetings';
import type { IMeeting, TMeetingsSource } from '@/interfaces/meetings/meeting';
import { MEETINGS_INVALIDATE_KEYS } from './meetings-invalidate-keys';

const useDeleteMeetingMutation = (source: TMeetingsSource, onSuccess?: () => void) => {
  const { t, } = useTranslation('meetings');

  return useDictionaryMutation<IMeeting>({
    mutationFn: (meeting) => MEETINGS_SERVICES[source].delete(meeting.id),
    invalidateKeys: MEETINGS_INVALIDATE_KEYS,
    successMessage: t('deleted'),
    onSuccess,
  });
}

export default useDeleteMeetingMutation;
