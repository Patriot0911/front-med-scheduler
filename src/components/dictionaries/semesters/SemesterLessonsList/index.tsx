'use client';

import { useTranslation } from 'react-i18next';
import dayjs from '@/lib/dayjs';
import type { ISemesterLessonsListProps } from '@/interfaces/dictionaries/semester-modals';
import Checkbox from '@/components/ui/Checkbox';

import styles from './styles.module.scss';

const SemesterLessonsList = ({ items, total, selectedIds, onSelectedChange, }: ISemesterLessonsListProps) => {
  const { t, } = useTranslation('dictionaries');
  const rest = total - items.length;
  const isSelectable = !!selectedIds && !!onSelectedChange;
  const selected = new Set(selectedIds);

  const toggle = (id: string, checked: boolean) => {
    onSelectedChange?.(checked ? [...selected, id] : [...selected].filter((selectedId) => selectedId !== id));
  };

  return (
    <div className={styles.list}>
      {isSelectable && (
        <Checkbox
          className={styles.all}
          label={t('semesters.lessons.selectAll', { count: items.length, })}
          checked={items.length > 0 && selected.size === items.length}
          indeterminate={selected.size > 0}
          onChange={(checked) => onSelectedChange(checked ? items.map(({ id, }) => id) : [])}
        />
      )}
      <ul className={styles.items}>
        {items.map((lesson) => {
          const content = (
            <>
              <span className={styles.date}>{dayjs(lesson.date).format('DD.MM.YYYY, HH:mm')}</span>
              <span className={styles.name}>{lesson.name}</span>
              <span className={styles.groups}>
                {lesson.studentGroups.map(({ name, }) => name).join(', ') || t('semesters.lessons.noGroups')}
              </span>
            </>
          );
          return (
            <li key={lesson.id} className={styles.item}>
              {isSelectable && (
                <Checkbox
                  checked={selected.has(lesson.id)}
                  onChange={(checked) => toggle(lesson.id, checked)}
                  aria-label={lesson.name}
                />
              )}
              <div className={styles.text}>{content}</div>
            </li>
          );
        })}
      </ul>
      {rest > 0 && <span className={styles.more}>{t('semesters.lessons.more', { count: rest, })}</span>}
    </div>
  );
};

export default SemesterLessonsList;
