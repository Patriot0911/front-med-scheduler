'use client';

import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { LuLibrary } from 'react-icons/lu';
import useMeQuery from '@/hooks/queries/auth/useMeQuery';
import useMyDisciplinesQuery from '@/hooks/queries/disciplines/useMyDisciplinesQuery';
import useTabParam from '@/hooks/shared/useTabParam';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { getErrorMessage } from '@/lib/errors';
import Loading from '@/components/ui/Loading';
import Panel from '@/components/ui/Panel';
import EmptyState from '@/components/ui/EmptyState';
import SubHeading from '@/components/ui/headings/SubHeading';
import DisciplineMaterials from '@/components/disciplines/DisciplineMaterials';
import MyDisciplinesList from '../MyDisciplinesList';

import styles from './styles.module.scss';

const DISCIPLINE_PARAM = 'discipline';

const MaterialsSection = () => {
  const { t, } = useTranslation('disciplines');
  const { data: user, } = useMeQuery();
  const isTeacher = !!user?.teacher;
  const { data: disciplines, isLoading, error, } = useMyDisciplinesQuery(isTeacher);

  const disciplineIds = useMemo(() => (disciplines ?? []).map(({ id, }) => id), [disciplines]);
  const { tab: selectedId, setTab: select, } = useTabParam(disciplineIds, DISCIPLINE_PARAM);
  const selected = disciplines?.find(({ id, }) => id === selectedId);

  if (!user || (isTeacher && isLoading)) {
    return <Loading />;
  }

  if (!isTeacher) {
    return <p className={styles.empty}>{t('materialsPage.noTeacher')}</p>;
  }

  if (error && !disciplines) {
    return <p className={styles.error}>{t('materialsPage.loadFailed', { error: getErrorMessage(error), })}</p>;
  }

  if (!disciplines?.length) {
    return (
      <section className={styles.section}>
        <p className={styles.description}>{t('materialsPage.description')}</p>
        <Panel variant={'muted'} className={styles.placeholder}>
          <EmptyState
            icon={<LuLibrary />}
            title={t('materialsPage.noDisciplinesTitle')}
            description={t('materialsPage.noDisciplines')}
          />
        </Panel>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <p className={styles.description}>{t('materialsPage.description')}</p>
      <div className={styles.layout}>
        <Panel variant={'muted'} className={styles.disciplines}>
          <SubHeading level={2} className={styles.title}>{t('materialsPage.myDisciplines')}</SubHeading>
          <MyDisciplinesList disciplines={disciplines} selectedId={selectedId} onSelect={select} />
        </Panel>
        <Panel variant={'surface'} className={styles.materials}>
          {selected && (
            <>
              <SubHeading level={2} className={styles.title}>
                {formatDisciplineLabel(selected.name, selected.departmentName)}
              </SubHeading>
              <DisciplineMaterials key={selected.id} source={'teacher'} disciplineId={selected.id} canAdd />
            </>
          )}
        </Panel>
      </div>
    </section>
  );
};

export default MaterialsSection;
