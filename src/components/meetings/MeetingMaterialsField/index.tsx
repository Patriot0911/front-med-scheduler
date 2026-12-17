'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { LuX } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import type { IMaterial } from '@/interfaces/disciplines/material';
import type { IMeetingMaterialsFieldProps, TMeetingMaterialLabel } from '@/interfaces/meetings/components';
import type { ISelectOption } from '@/interfaces/ui/selectors';
import useUsableDisciplinesQuery from '@/hooks/queries/disciplines/useUsableDisciplinesQuery';
import useDisciplinesDictionaryQuery from '@/hooks/queries/dictionaries/useDisciplinesDictionaryQuery';
import useDisciplineMaterialsQuery from '@/hooks/queries/disciplines/useDisciplineMaterialsQuery';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { getErrorMessage } from '@/lib/errors';
import { MAX_MEETING_MATERIALS } from '@/lib/meetings';
import Select from '@/components/ui/Select';
import Checkbox from '@/components/ui/Checkbox';
import Loading from '@/components/ui/Loading';
import type { TMeetingForm } from '../MeetingFormModal/components/MeetingForm/meeting.scheme';

import styles from './styles.module.scss';

/**
 * Materials approved at the meeting: pick a discipline, then check its materials. The checked ones of every discipline
 * are listed below with their names (the meeting's own come from `meeting.materials`). A material approved at another
 * meeting can't be checked: the API answers 409 for it.
 */
const MeetingMaterialsField = ({ source, meeting, }: IMeetingMaterialsFieldProps) => {
  const { t, } = useTranslation('meetings');
  const { control, setValue, formState: { errors, isSubmitting, }, } = useFormContext<TMeetingForm>();
  const materialIds = useWatch({ control, name: 'materialIds', });
  const [disciplineId, setDisciplineId] = useState('');
  const [labels, setLabels] = useState(() => new Map<string, TMeetingMaterialLabel>(
    (meeting?.materials ?? []).map((material) => [material.id, material]),
  ));
  const ownIds = useMemo(() => new Set((meeting?.materials ?? []).map(({ id, }) => id)), [meeting]);

  const usable = useUsableDisciplinesQuery(source === 'teacher');
  const dictionary = useDisciplinesDictionaryQuery(source === 'admin');
  const disciplinesData = source === 'admin' ? dictionary.data : usable.data;
  const disciplines = useMemo(() => disciplinesData ?? [], [disciplinesData]);
  const disciplineOptions = useMemo(
    (): ISelectOption[] => disciplines.map(({ id, name, departmentName, }) => ({
      value: id,
      label: formatDisciplineLabel(name, departmentName),
    })),
    [disciplines],
  );
  const discipline = disciplines.find(({ id, }) => id === disciplineId);

  const materials = useDisciplineMaterialsQuery(source, disciplineId || null);
  const isFull = materialIds.length >= MAX_MEETING_MATERIALS;

  const setIds = (ids: string[]) => setValue('materialIds', ids, { shouldDirty: true, shouldValidate: true, });

  const toggle = (material: IMaterial, checked: boolean) => {
    if (!checked) {
      setIds(materialIds.filter((id) => id !== material.id));
      return;
    }
    if (discipline) {
      setLabels((prev) => new Map(prev).set(material.id, {
        id: material.id,
        title: material.title,
        disciplineName: discipline.name,
        departmentName: discipline.departmentName,
      }));
    }
    setIds([...materialIds, material.id]);
  };

  const approvedElsewhere = (material: IMaterial) => (
    material.approvedAt && !ownIds.has(material.id) ? material.approvedAt : null
  );

  const renderMaterials = () => {
    if (!disciplineId) return <p className={styles.placeholder}>{t('form.pickDiscipline')}</p>;
    if (materials.isLoading) return <Loading />;
    if (materials.error) {
      return <p className={styles.error}>{t('form.materialsLoadFailed', { error: getErrorMessage(materials.error), })}</p>;
    }
    if (!materials.data?.length) return <p className={styles.placeholder}>{t('form.disciplineEmpty')}</p>;
    return (
      <ul className={styles.options}>
        {materials.data.map((material) => {
          const checked = materialIds.includes(material.id);
          const approval = approvedElsewhere(material);
          return (
            <li key={material.id} className={styles.option}>
              <Checkbox
                checked={checked}
                disabled={isSubmitting || (!checked && (!!approval || isFull))}
                onChange={(next) => toggle(material, next)}
                label={material.title}
              />
              {approval && (
                <span className={styles.approved}>
                  {t('form.approvedElsewhere', { title: approval.title, date: dayjs(approval.date).format('D MMM YYYY'), })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  const error = errors.materialIds?.message;

  return (
    <div className={styles.field}>
      <Select<ISelectOption>
        options={disciplineOptions}
        value={disciplineId}
        onChange={setDisciplineId}
        label={t('form.discipline')}
        placeholder={disciplines.length || usable.isLoading || dictionary.isLoading
          ? t('form.disciplinePlaceholder')
          : t('form.noDisciplines')}
        disabled={!disciplines.length}
        hideErrorMessage
        searchable
      >
        <Select.Selected<ISelectOption>>
          {(option) => option.label}
        </Select.Selected>
        <Select.Area>
          <Select.Search placeholder={t('form.searchDiscipline')} />
          <Select.Option<ISelectOption>>
            {(option) => option.label}
          </Select.Option>
        </Select.Area>
      </Select>

      <div className={styles.picker}>{renderMaterials()}</div>

      <div className={styles.selected}>
        <span className={styles['selected-title']}>
          {t('form.selectedMaterials', { count: materialIds.length, max: MAX_MEETING_MATERIALS, })}
        </span>
        {materialIds.length
          ? (
            <ul className={styles.chips}>
              {materialIds.map((id) => {
                const label = labels.get(id);
                const title = label?.title ?? id;
                return (
                  <li key={id} className={styles.chip}>
                    <span className={styles['chip-text']}>
                      <span className={styles['chip-title']}>{title}</span>
                      {label && (
                        <span className={styles['chip-discipline']}>
                          {formatDisciplineLabel(label.disciplineName, label.departmentName)}
                        </span>
                      )}
                    </span>
                    <button
                      type={'button'}
                      className={styles.remove}
                      aria-label={t('form.removeMaterial', { title, })}
                      title={t('form.removeMaterial', { title, })}
                      disabled={isSubmitting}
                      onClick={() => setIds(materialIds.filter((materialId) => materialId !== id))}
                    >
                      <LuX />
                    </button>
                  </li>
                );
              })}
            </ul>
          )
          : <p className={styles.placeholder}>{t('form.noSelectedMaterials')}</p>}
        {isFull && <p className={styles.placeholder}>{t('form.materialsLimit', { max: MAX_MEETING_MATERIALS, })}</p>}
        {error && <p className={styles.error} role={'alert'}>{error}</p>}
      </div>
    </div>
  );
}

export default MeetingMaterialsField;
