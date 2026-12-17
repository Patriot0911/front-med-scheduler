'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { LuX } from 'react-icons/lu';
import type { IMeetingMaterialsFieldProps } from '@/interfaces/meetings/components';
import type { IMaterial } from '@/interfaces/materials/material';
import { MAX_MEETING_MATERIALS } from '@/lib/meetings';
import Checkbox from '@/components/ui/Checkbox';
import MaterialsPicker from '@/components/materials/MaterialsPicker';
import type { TMeetingForm } from '../MeetingFormModal/components/MeetingForm/meeting.scheme';

import styles from './styles.module.scss';

/**
 * Materials linked to the meeting: checked in the library (the meeting's own already checked) and listed below.
 * Titles of the checked ones are remembered, since the picker shows only one page of the library.
 */
const MeetingMaterialsField = ({ source, meeting, }: IMeetingMaterialsFieldProps) => {
  const { t, } = useTranslation('meetings');
  const { control, setValue, formState: { errors, isSubmitting, }, } = useFormContext<TMeetingForm>();
  const materialIds = useWatch({ control, name: 'materialIds', });
  const [titles, setTitles] = useState(() => new Map<string, string>(
    (meeting?.materials ?? []).map(({ id, title, }) => [id, title]),
  ));
  const isFull = materialIds.length >= MAX_MEETING_MATERIALS;

  const setIds = (ids: string[]) => setValue('materialIds', ids, { shouldDirty: true, shouldValidate: true, });

  const toggle = (material: IMaterial, checked: boolean) => {
    if (!checked) {
      setIds(materialIds.filter((id) => id !== material.id));
      return;
    }
    setTitles((prev) => new Map(prev).set(material.id, material.title));
    setIds([...materialIds, material.id]);
  };

  const error = errors.materialIds?.message;

  return (
    <div className={styles.field}>
      <MaterialsPicker
        source={source}
        renderAction={(material) => {
          const checked = materialIds.includes(material.id);
          return (
            <Checkbox
              checked={checked}
              disabled={isSubmitting || (!checked && isFull)}
              onChange={(next) => toggle(material, next)}
              aria-label={material.title}
            />
          );
        }}
      />

      <div className={styles.selected}>
        <span className={styles['selected-title']}>
          {t('form.selectedMaterials', { count: materialIds.length, max: MAX_MEETING_MATERIALS, })}
        </span>
        {materialIds.length
          ? (
            <ul className={styles.chips}>
              {materialIds.map((id) => {
                const title = titles.get(id) ?? id;
                return (
                  <li key={id} className={styles.chip}>
                    <span className={styles['chip-text']}>
                      <span className={styles['chip-title']}>{title}</span>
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
