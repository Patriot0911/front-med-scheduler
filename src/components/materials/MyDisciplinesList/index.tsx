'use client';

import { useTranslation } from 'react-i18next';
import type { IMyDisciplinesListProps } from '@/interfaces/materials/components';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { cn } from '@/lib/cn';

import styles from './styles.module.scss';

const MyDisciplinesList = ({ disciplines, selectedId, onSelect, }: IMyDisciplinesListProps) => {
  const { t, } = useTranslation('disciplines');

  return (
    <nav aria-label={t('materialsPage.myDisciplines')}>
      <ul className={styles.list}>
        {disciplines.map((discipline) => {
          const isSelected = discipline.id === selectedId;
          return (
            <li key={discipline.id}>
              <button
                type={'button'}
                className={cn(styles.item, isSelected && styles.selected)}
                aria-current={isSelected ? 'true' : undefined}
                onClick={() => onSelect(discipline.id)}
              >
                <span className={styles.name}>{formatDisciplineLabel(discipline.name, discipline.departmentName)}</span>
                <span className={styles.count}>
                  {t('materialsPage.materialsCount', { count: discipline.materialsCount, })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MyDisciplinesList;
