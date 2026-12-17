import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import { MEETINGS_SERVICES } from '@/lib/meetings';
import type { IMeeting, IMeetingPayload, TMeetingsSource } from '@/interfaces/meetings/meeting';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { MEETINGS_INVALIDATE_KEYS } from './meetings-invalidate-keys';

/** Creates a meeting or, with `meeting`, replaces all its fields */
const useSaveMeetingMutation = (
  source: TMeetingsSource,
  meeting: IMeeting | null,
  onSuccess?: () => void,
  form?: IServerErrorsTarget,
) => {
  const { t, } = useTranslation('meetings');

  return useDictionaryMutation<IMeetingPayload>({
    mutationFn: (payload) => (meeting
      ? MEETINGS_SERVICES[source].edit(meeting.id, payload)
      : MEETINGS_SERVICES[source].create(payload)),
    invalidateKeys: MEETINGS_INVALIDATE_KEYS,
    successMessage: meeting ? t('updated') : t('created'),
    onSuccess,
    form,
  });
}

export default useSaveMeetingMutation;
