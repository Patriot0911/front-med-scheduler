'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { IDiscipline } from '@/interfaces/disciplines/discipline';
import type { IDisciplineFormModalProps } from '@/interfaces/disciplines/components';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import useSaveDisciplineMutation from '@/hooks/mutations/disciplines/useSaveDisciplineMutation';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import { formErrorsTarget } from '@/lib/errors';
import DictionaryModal from '@/components/modals/DictionaryModal';
import FormInput from '@/components/ui/FormInput';
import FormSelect from '@/components/ui/FormSelect';
import Input from '@/components/ui/Input';
import DisciplineTeachersField from '../DisciplineTeachersField';
import { createDisciplineSchema, type TDisciplineForm } from './discipline.scheme';

const toFormValues = (discipline: IDiscipline | null): TDisciplineForm => ({
  name: discipline?.name ?? '',
  departmentId: discipline?.departmentId ?? '',
  teacherIds: discipline?.teachers.map(({ id, }) => id) ?? [],
});

const DisciplineFormModal = ({ isOpen, item, onClose, source, }: IDisciplineFormModalProps) => {
  const { t, } = useTranslation('disciplines');
  const isAdmin = source === 'admin';
  const isDepartmentPicked = isAdmin && !item;
  const schema = useMemo(() => createDisciplineSchema(isDepartmentPicked), [isDepartmentPicked]);
  const methods = useForm<TDisciplineForm>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: toFormValues(item),
  });

  const { data: departments, } = useDepartmentsDictionaryQuery(isOpen && isDepartmentPicked);
  const departmentOptions = useMemo(
    (): ISelectOption[] => (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, })),
    [departments],
  );

  const mutation = useSaveDisciplineMutation(
    source,
    item,
    onClose,
    formErrorsTarget({
      methods,
      fieldLabels: { name: t('form.name'), departmentId: t('form.department'), teacherIds: t('form.teachers'), },
    }),
  );

  const { reset: resetMutation, } = mutation;
  useEffect(() => {
    if (isOpen) {
      methods.reset(toFormValues(item));
      resetMutation();
    }
  }, [isOpen, item, methods, resetMutation]);

  return (
    <DictionaryModal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? t('form.editTitle') : t('form.createTitle')}
      description={item
        ? t('form.editDescription')
        : isAdmin ? t('form.adminCreateDescription') : t('form.createDescription')}
      methods={methods}
      onSubmit={(data: TDisciplineForm) => mutation.mutate({
        name: data.name.trim(),
        departmentId: data.departmentId,
        teacherIds: data.teacherIds,
      })}
      isPending={mutation.isPending}
      isEdit={!!item}
    >
      <FormInput<TDisciplineForm>
        name={'name'}
        label={t('form.name')}
        placeholder={t('form.namePlaceholder')}
        required
      />
      {isDepartmentPicked && (
        <FormSelect<TDisciplineForm, ISelectOption>
          name={'departmentId'}
          label={t('form.department')}
          hint={t('form.departmentHint')}
          options={departmentOptions}
          placeholder={t('form.departmentPlaceholder')}
          required
          searchable
        >
          <FormSelect.Selected<ISelectOption>>
            {(option) => option.label}
          </FormSelect.Selected>
          <FormSelect.Area>
            <FormSelect.Search placeholder={t('form.searchDepartment')} />
            <FormSelect.Option<ISelectOption>>
              {(option) => option.label}
            </FormSelect.Option>
          </FormSelect.Area>
        </FormSelect>
      )}
      {isAdmin && item && (
        <Input
          name={'discipline-department'}
          label={t('form.department')}
          hint={t('form.departmentLocked')}
          value={item.departmentName}
          disabled
          readOnly
          hideErrorMessage
        />
      )}
      <DisciplineTeachersField currentTeachers={item?.teachers ?? []} isEnabled={isOpen} />
    </DictionaryModal>
  );
}

export default DisciplineFormModal;
