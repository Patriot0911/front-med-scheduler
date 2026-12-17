import { useTranslation } from 'react-i18next';
import useDictionaryMutation from '@/hooks/mutations/dictionaries/useDictionaryMutation';
import DisciplinesService from '@/lib/services/disciplines.service';
import AdminDisciplinesService from '@/lib/services/admin-disciplines.service';
import { DISCIPLINES_SERVICES, isSameIds } from '@/lib/disciplines';
import type { IAdminDisciplinePayload, IDiscipline, TDisciplinesSource } from '@/interfaces/disciplines/discipline';
import type { IServerErrorsTarget } from '@/interfaces/shared/server-errors';
import { DISCIPLINE_LESSONS_INVALIDATE_KEYS, DISCIPLINES_INVALIDATE_KEYS } from './disciplines-invalidate-keys';

/**
 * Creates a discipline with its teachers (the head's one goes to their department, the admin picks it);
 * for an existing one renames it and replaces the teachers, only what changed
 */
const useSaveDisciplineMutation = (
  source: TDisciplinesSource,
  discipline: IDiscipline | null,
  onSuccess?: () => void,
  form?: IServerErrorsTarget,
) => {
  const { t, } = useTranslation('disciplines');

  return useDictionaryMutation<Required<IAdminDisciplinePayload>>({
    mutationFn: async ({ name, departmentId, teacherIds, }) => {
      if (!discipline) {
        return source === 'admin'
          ? AdminDisciplinesService.create({ name, departmentId, teacherIds, })
          : DisciplinesService.create({ name, teacherIds, });
      }
      const service = DISCIPLINES_SERVICES[source];
      if (name !== discipline.name) {
        await service.rename(discipline.id, { name, });
      }
      if (!isSameIds(teacherIds, discipline.teachers.map(({ id, }) => id))) {
        await service.setTeachers(discipline.id, { teacherIds, });
      }
      return true;
    },
    invalidateKeys: discipline ? DISCIPLINE_LESSONS_INVALIDATE_KEYS : DISCIPLINES_INVALIDATE_KEYS,
    successMessage: discipline ? t('updated') : t('created'),
    onSuccess,
    form,
  });
}

export default useSaveDisciplineMutation;
