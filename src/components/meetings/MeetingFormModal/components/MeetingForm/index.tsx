'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LuShieldAlert } from 'react-icons/lu';
import type { IMeeting, IMeetingPayload } from '@/interfaces/meetings/meeting';
import type { IMeetingFormProps } from '@/interfaces/meetings/components';
import type { IDisciplineTeacherOption } from '@/interfaces/disciplines/components';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import useSaveMeetingMutation from '@/hooks/mutations/meetings/useSaveMeetingMutation';
import useDepartmentsDictionaryQuery from '@/hooks/queries/dictionaries/useDepartmentsDictionaryQuery';
import useTeachersDictionaryQuery from '@/hooks/queries/dictionaries/useTeachersDictionaryQuery';
import { formErrorsTarget } from '@/lib/errors';
import { DEFAULT_MEETING_DURATION, nextHourMeetingDate } from '@/lib/meetings';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import FormInput from '@/components/ui/FormInput';
import FormTextarea from '@/components/ui/FormTextarea';
import FormMultiSelect from '@/components/ui/FormMultiSelect';
import FormDateTimeField from '@/components/ui/FormDateTimeField';
import MeetingMaterialsField from '../../../MeetingMaterialsField';
import { meetingSchema, type TMeetingForm } from './meeting.scheme';

import styles from './styles.module.scss';

const toFormValues = (meeting: IMeeting | null, draftDate: Date | null): TMeetingForm => ({
  title: meeting?.title ?? '',
  date: meeting ? new Date(meeting.date) : draftDate ?? nextHourMeetingDate(),
  duration: String(meeting?.duration ?? DEFAULT_MEETING_DURATION),
  meetingUrl: meeting?.meetingUrl ?? '',
  notes: meeting?.notes ?? '',
  departmentIds: meeting?.departments.map(({ id, }) => id) ?? [],
  teacherIds: meeting?.teachers.map(({ id, }) => id) ?? [],
  materialIds: meeting?.materials.map(({ id, }) => id) ?? [],
});

const toPayload = (form: TMeetingForm): IMeetingPayload => ({
  title: form.title.trim(),
  date: form.date.toISOString(),
  duration: Number(form.duration),
  meetingUrl: form.meetingUrl.trim() || null,
  notes: form.notes.trim() || null,
  departmentIds: form.departmentIds,
  teacherIds: form.teacherIds,
  materialIds: form.materialIds,
});

const matchesTeacher = (option: IDisciplineTeacherOption, search: string) => {
  const query = search.trim().toLowerCase();
  return option.label.toLowerCase().includes(query) || !!option.departmentName?.toLowerCase().includes(query);
};

const MeetingForm = ({ source, meeting, draftDate = null, onClose, }: IMeetingFormProps) => {
  const { t, } = useTranslation(['meetings', 'common']);
  const isEdit = !!meeting;
  const methods = useForm<TMeetingForm>({
    resolver: zodResolver(meetingSchema),
    mode: 'onTouched',
    defaultValues: toFormValues(meeting, draftDate),
  });

  const { data: departments, } = useDepartmentsDictionaryQuery();
  const { data: teachers, } = useTeachersDictionaryQuery();

  const departmentOptions = useMemo((): ISelectOption[] => {
    const items = (departments ?? []).map(({ id, name, }) => ({ value: id, label: name, }));
    const missing = (meeting?.departments ?? [])
      .filter(({ id, }) => !items.some(({ value, }) => value === id))
      .map(({ id, name, }) => ({ value: id, label: name, }));
    return [...missing, ...items];
  }, [departments, meeting]);

  const teacherOptions = useMemo((): IDisciplineTeacherOption[] => {
    const departmentNames = new Map((departments ?? []).map(({ id, name, }) => [id, name]));
    const items = (teachers ?? []).map(({ id, name, departmentId, }): IDisciplineTeacherOption => ({
      value: id,
      label: name,
      departmentName: departmentId ? departmentNames.get(departmentId) ?? null : null,
    }));
    const missing = (meeting?.teachers ?? [])
      .filter(({ id, }) => !items.some(({ value, }) => value === id))
      .map(({ id, name, }) => ({ value: id, label: name, departmentName: null, }));
    return [...missing, ...items];
  }, [teachers, departments, meeting]);

  const mutation = useSaveMeetingMutation(
    source,
    meeting,
    onClose,
    formErrorsTarget({
      methods,
      fieldLabels: {
        title: t('form.title'),
        date: t('form.date'),
        duration: t('form.duration'),
        meetingUrl: t('form.meetingUrl'),
        notes: t('form.notes'),
        departmentIds: t('form.departments'),
        teacherIds: t('form.teachers'),
        materialIds: t('form.materials'),
      },
    }),
  );
  const isLocked = mutation.isPending || mutation.isSuccess;

  return (
    <Modal.FormBody methods={methods} onSubmit={methods.handleSubmit((form) => mutation.mutate(toPayload(form)))}>
      <Modal.Header
        title={isEdit ? t('form.editTitle') : t('form.createTitle')}
        description={isEdit
          ? t('form.editDescription')
          : source === 'admin' ? t('form.adminCreateDescription') : t('form.createDescription')}
      />
      <Modal.Content>
        <fieldset className={styles.fields} disabled={isLocked}>
          <FormInput<TMeetingForm>
            name={'title'}
            label={t('form.title')}
            placeholder={t('form.titlePlaceholder')}
            maxLength={200}
            hideHintOnError
            required
          />
          <div className={styles.row}>
            <FormDateTimeField<TMeetingForm> name={'date'} label={t('form.date')} withTime required />
            <FormInput<TMeetingForm>
              name={'duration'}
              label={t('form.duration')}
              type={'number'}
              min={5}
              max={1440}
              step={5}
              hideHintOnError
              required
            />
          </div>
          <FormInput<TMeetingForm>
            name={'meetingUrl'}
            inputMode={'url'}
            autoComplete={'off'}
            label={t('form.meetingUrl')}
            placeholder={t('form.meetingUrlPlaceholder')}
            hideHintOnError
          />
          <p className={styles.notice}>
            <LuShieldAlert className={styles['notice-icon']} aria-hidden />
            {t('form.meetingUrlHint')}
          </p>
          <FormTextarea<TMeetingForm>
            name={'notes'}
            label={t('form.notes')}
            placeholder={t('form.notesPlaceholder')}
            maxLength={10000}
            rows={3}
            maxRows={10}
          />

          <div className={styles.section}>
            <h3 className={styles['section-title']}>{t('form.participants')}</h3>
            <p className={styles['section-hint']}>{t('form.participantsHint')}</p>
            <FormMultiSelect<TMeetingForm, ISelectOption>
              name={'departmentIds'}
              label={t('form.departments')}
              options={departmentOptions}
              placeholder={t('form.noDepartments')}
              searchPlaceholder={t('form.searchDepartment')}
              searchable
            />
            <FormMultiSelect<TMeetingForm, IDisciplineTeacherOption>
              name={'teacherIds'}
              label={t('form.teachers')}
              options={teacherOptions}
              placeholder={t('form.noTeachers')}
              searchPlaceholder={t('form.searchTeacher')}
              filterOption={matchesTeacher}
              renderOption={(option) => (
                <span className={styles.option}>
                  <span className={styles['option-name']}>{option.label}</span>
                  {option.departmentName && <span className={styles['option-department']}>{option.departmentName}</span>}
                </span>
              )}
              searchable
            />
          </div>

          <div className={styles.section}>
            <h3 className={styles['section-title']}>{t('form.materials')}</h3>
            <p className={styles['section-hint']}>
              {source === 'admin' ? t('form.adminMaterialsHint') : t('form.materialsHint')}
            </p>
            <MeetingMaterialsField source={source} meeting={meeting} />
          </div>
        </fieldset>
      </Modal.Content>
      <Modal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose} disabled={mutation.isPending}>
          {t('common:actions.cancel')}
        </Button>
        <Button
          type={'submit'}
          className={'flex-1'}
          isLoading={mutation.isPending}
          disabled={isLocked || (isEdit && !methods.formState.isDirty)}
        >
          {isEdit ? t('common:actions.saveChanges') : t('common:actions.create')}
        </Button>
      </Modal.Footer>
    </Modal.FormBody>
  );
}

export default MeetingForm;
