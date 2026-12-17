'use client';

import { useTranslation } from 'react-i18next';
import { LuBookOpen, LuBuilding2, LuLibrary, LuUser, LuUsers } from 'react-icons/lu';
import { cn } from '@/lib/cn';
import { getLessonStart } from '@/lib/lessons-calendar';
import { formatDisciplineLabel } from '@/lib/disciplines';
import type { ITodayLessonRowProps } from '@/interfaces/overview/today';

import styles from './styles.module.scss';

const joinNames = (items: { name: string }[]) => items.map(({ name, }) => name).join(', ');

const TodayLessonRow = ({ lesson, role, now, onOpen, }: ITodayLessonRowProps) => {
  const { t, } = useTranslation('overview');
  const start = getLessonStart(lesson);
  const end = start.add(lesson.duration, 'minute');
  const isPast = end.valueOf() <= now;
  const isCurrent = !isPast && start.valueOf() <= now;
  const people = role === 'teaching' ? lesson.studentGroups : lesson.teachers;
  const PeopleIcon = role === 'teaching' ? LuUsers : LuUser;
  const discipline = lesson.disciplineName && formatDisciplineLabel(lesson.disciplineName, lesson.disciplineDepartmentName);

  return (
    <button
      type={'button'}
      className={cn(styles.row, isPast && styles.past, isCurrent && styles.current)}
      onClick={() => onOpen(lesson)}
    >
      <span className={styles.time}>
        {start.format('HH:mm')}–{end.format('HH:mm')}
      </span>
      <span className={styles.main}>
        <span className={styles.name} title={lesson.name}>{lesson.name}</span>
        <span className={styles.meta}>
          <span className={styles['meta-item']} title={lesson.lessonTypeName}>
            <LuBookOpen aria-hidden />
            <span className={styles['meta-text']}>{lesson.lessonTypeName}</span>
          </span>
          {discipline && (
            <span className={styles['meta-item']} title={discipline}>
              <LuLibrary aria-hidden />
              <span className={styles['meta-text']}>{discipline}</span>
            </span>
          )}
          {!!people.length && (
            <span className={styles['meta-item']} title={joinNames(people)}>
              <PeopleIcon aria-hidden />
              <span className={styles['meta-text']}>{joinNames(people)}</span>
            </span>
          )}
          {!!lesson.departments.length && (
            <span className={styles['meta-item']} title={joinNames(lesson.departments)}>
              <LuBuilding2 aria-hidden />
              <span className={styles['meta-text']}>{joinNames(lesson.departments)}</span>
            </span>
          )}
        </span>
      </span>
      {isCurrent && <span className={styles.badge}>{t('today.now')}</span>}
    </button>
  );
};

export default TodayLessonRow;
