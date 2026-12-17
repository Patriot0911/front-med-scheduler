'use client';

import { useTranslation } from 'react-i18next';
import useTabParam from '@/hooks/shared/useTabParam';
import type { TLessonsMode } from '@/interfaces/lessons/filters';
import type { ITeacherLessonsPanelProps } from '@/interfaces/lessons/sections';
import LessonsBrowser from '../LessonsBrowser';
import LessonsModeSwitch from '../LessonsModeSwitch';
import LessonsListPanel, { LESSONS_LIST_TABS } from '../LessonsListPanel';

import styles from './styles.module.scss';

const MODES: TLessonsMode[] = ['calendar', 'list'];
const LIST_TAB_PARAM = 'list';

/** Calendar / list of a teacher's lessons and their lesson groups; the profile is checked by the page's section */
const TeacherLessonsPanel = ({ view, }: ITeacherLessonsPanelProps) => {
  const { t, } = useTranslation('lessons');
  const { tab: mode = 'calendar', setTab: setMode, } = useTabParam(MODES, 'mode');
  const { tab: listTab, } = useTabParam(LESSONS_LIST_TABS, LIST_TAB_PARAM);
  const isGroupsList = mode === 'list' && listTab === 'lesson-groups';

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <p className={styles.description}>
          {t(`sections.teaching.description.${isGroupsList ? 'lessonGroups' : view}`)}
        </p>
        <LessonsModeSwitch value={mode} onChange={setMode} />
      </div>
      {mode === 'calendar'
        ? <LessonsBrowser view={view} />
        : (
          <LessonsListPanel
            view={view}
            canEdit
            groupsSource={'usable'}
            canManageGroups={false}
            tabParam={LIST_TAB_PARAM}
          />
        )}
    </section>
  );
}

export default TeacherLessonsPanel;
