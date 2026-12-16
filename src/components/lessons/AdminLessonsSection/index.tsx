'use client';

import { useTranslation } from 'react-i18next';
import { ACCESS } from '@/configs/access.config';
import type { TLessonsMode } from '@/interfaces/lessons/filters';
import usePermissions from '@/hooks/queries/auth/usePermissions';
import useTabParam from '@/hooks/shared/useTabParam';
import Loading from '@/components/ui/Loading';
import LessonsBrowser from '../LessonsBrowser';
import LessonsModeSwitch from '../LessonsModeSwitch';
import LessonsListPanel from '../LessonsListPanel';

import styles from './styles.module.scss';

const MODES: TLessonsMode[] = ['calendar', 'list'];

const AdminLessonsSection = () => {
  const { t, } = useTranslation('lessons');
  const { hasAny, isReady, } = usePermissions();
  const { tab: mode = 'calendar', setTab: setMode, } = useTabParam(MODES, 'mode');

  if (!isReady) {
    return <Loading />;
  }

  if (!hasAny(ACCESS.lessons.read)) {
    return (
      <p className={styles.empty}>
        {t('sections.admin.noAccess')}
      </p>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <p className={styles.description}>
          {hasAny(ACCESS.lessons.manage)
            ? t('sections.admin.descriptionManage')
            : t('sections.admin.descriptionView')}
        </p>
        <LessonsModeSwitch value={mode} onChange={setMode} />
      </div>
      {mode === 'calendar'
        ? <LessonsBrowser view={'admin'} canEdit={hasAny(ACCESS.lessons.manage)} />
        : (
          <LessonsListPanel
            view={'admin'}
            canEdit={hasAny(ACCESS.lessons.manage)}
            groupsSource={'admin'}
            canManageGroups={hasAny(ACCESS.lessons.manage)}
            tabParam={'tab'}
          />
        )}
    </section>
  );
}

export default AdminLessonsSection;
