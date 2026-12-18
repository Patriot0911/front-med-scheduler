'use client';

import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { LuCalendar, LuLibrary, LuNotebookPen, LuUser, LuUsers } from 'react-icons/lu';
import { getLessonStart } from '@/lib/lessons-calendar';
import { formatDisciplineLabel } from '@/lib/disciplines';
import type { ILessonDetailsProps } from '@/interfaces/lessons/modal';
import type { ILessonRef } from '@/interfaces/lessons/lesson';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import DetailSection from '@/components/ui/DetailSection';
import TagList from '@/components/ui/TagList';
import LinkedMaterialsSection from '@/components/materials/LinkedMaterialsSection';

import styles from './styles.module.scss';

const formatDuration = (minutes: number, t: TFunction<'lessons'>) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    hours && t('details.hours', { count: hours, }),
    rest && t('details.minutes', { count: rest, }),
  ].filter(Boolean).join(' ');
};

const toTags = (items: ILessonRef[]) => items.map(({ id, name, }) => ({ key: id, label: name, }));

const LessonDetails = ({ lesson, hideMaterials, }: ILessonDetailsProps) => {
  const { t, } = useTranslation('lessons');
  const { data: user, } = useMeQuery();
  const start = getLessonStart(lesson);
  const end = start.add(lesson.duration, 'minute');

  return (
    <div className={styles.content}>
      <div className={styles.summary}>
        <span className={styles['summary-icon']} aria-hidden><LuCalendar /></span>
        <div className={styles['summary-text']}>
          <span className={styles.date}>{start.format('dddd, D MMMM YYYY')}</span>
          <span className={styles.time}>
            {start.format('HH:mm')} – {end.format('HH:mm')}
            <span className={styles.duration}>{formatDuration(lesson.duration, t)}</span>
          </span>
        </div>
        <span className={styles.type}>{lesson.lessonTypeName}</span>
      </div>

      {lesson.disciplineName && (
        <DetailSection icon={<LuLibrary />} label={t('details.discipline')}>
          <span className={styles.value}>{formatDisciplineLabel(lesson.disciplineName, lesson.disciplineDepartmentName)}</span>
        </DetailSection>
      )}

      <DetailSection icon={<LuUser />} label={t('details.teachers')}>
        {lesson.teachers.length
          ? <TagList items={toTags(lesson.teachers)} />
          : <span className={styles.empty}>—</span>}
      </DetailSection>

      <DetailSection icon={<LuUsers />} label={t('details.groups')}>
        {lesson.studentGroups.length
          ? <TagList items={toTags(lesson.studentGroups)} />
          : <span className={styles.empty}>—</span>}
      </DetailSection>

      {!!lesson.note && (
        <DetailSection icon={<LuNotebookPen />} label={t('details.note')}>
          <p className={styles.note}>{lesson.note}</p>
        </DetailSection>
      )}

      {!hideMaterials && lesson.canEdit && !!user?.teacher && (
        <LinkedMaterialsSection
          target={{ type: 'lesson', targetId: lesson.id, }}
          subject={lesson.name}
          canEdit
        />
      )}
    </div>
  );
};

export default LessonDetails;
