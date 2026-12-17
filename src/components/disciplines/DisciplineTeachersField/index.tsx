'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { LuX } from 'react-icons/lu';
import type { IDisciplineTeacherOption, IDisciplineTeachersFieldProps } from '@/interfaces/disciplines/components';
import useTeachersDictionaryQuery from '@/hooks/queries/dictionaries/useTeachersDictionaryQuery';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import FormMultiSelect from '@/components/ui/FormMultiSelect';
import TeacherList from '@/components/dictionaries/TeacherList';
import type { TDisciplineForm } from '../DisciplineFormModal/discipline.scheme';

import styles from './styles.module.scss';

const matchesSearch = (option: IDisciplineTeacherOption, search: string) => {
  const query = search.trim().toLowerCase();
  return option.label.toLowerCase().includes(query) || !!option.departmentName?.toLowerCase().includes(query);
};

/** Teachers of a discipline, from any department: a multi-select plus the chosen ones with their departments */
const DisciplineTeachersField = ({ currentTeachers, isEnabled, }: IDisciplineTeachersFieldProps) => {
  const { t, } = useTranslation('disciplines');
  const { control, setValue, formState: { isSubmitting, }, } = useFormContext<TDisciplineForm>();
  const teacherIds = useWatch({ control, name: 'teacherIds', });
  const { data: teachers, } = useTeachersDictionaryQuery(isEnabled);
  const { data: departments, } = useDepartmentsDictionaryQuery(isEnabled);

  const options = useMemo((): IDisciplineTeacherOption[] => {
    const departmentNames = new Map((departments ?? []).map(({ id, name, }) => [id, name]));
    const items = (teachers ?? []).map(({ id, name, departmentId, }): IDisciplineTeacherOption => ({
      value: id,
      label: name,
      departmentName: departmentId ? departmentNames.get(departmentId) ?? null : null,
    }));
    const missing = currentTeachers
      .filter(({ id, }) => !items.some(({ value, }) => value === id))
      .map(({ id, name, departmentName, }) => ({ value: id, label: name, departmentName, }));
    return [...missing, ...items];
  }, [teachers, departments, currentTeachers]);

  const selected = options.filter(({ value, }) => teacherIds.includes(value));
  const remove = (id: string) => setValue(
    'teacherIds',
    teacherIds.filter((teacherId) => teacherId !== id),
    { shouldDirty: true, shouldValidate: true, },
  );

  return (
    <div className={styles.field}>
      <FormMultiSelect<TDisciplineForm, IDisciplineTeacherOption>
        name={'teacherIds'}
        label={t('form.teachers')}
        hint={t('form.teachersHint')}
        options={options}
        placeholder={t('form.noTeachers')}
        searchPlaceholder={t('form.searchTeacher')}
        filterOption={matchesSearch}
        renderOption={(option) => (
          <span className={styles.option}>
            <span className={styles['option-name']}>{option.label}</span>
            {option.departmentName && <span className={styles['option-department']}>{option.departmentName}</span>}
          </span>
        )}
        searchable
      />
      <TeacherList
        className={styles.list}
        isEmpty={!selected.length}
        emptyText={t('form.teachersEmpty')}
      >
        {selected.map((teacher) => (
          <TeacherList.Item
            key={teacher.value}
            name={teacher.label}
            badges={<TeacherList.Badge>{teacher.departmentName ?? t('noDepartment')}</TeacherList.Badge>}
            action={(
              <TeacherList.Action
                icon={<LuX />}
                label={t('form.removeTeacher', { name: teacher.label, })}
                variant={'danger'}
                disabled={isSubmitting}
                onClick={() => remove(teacher.value)}
              />
            )}
          />
        ))}
      </TeacherList>
    </div>
  );
}

export default DisciplineTeachersField;
