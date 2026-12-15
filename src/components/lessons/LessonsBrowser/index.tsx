'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import dayjs from '@/lib/dayjs';
import { LESSONS_VIEWS } from '@/configs/lessons-views.config';
import { LESSONS_EXPORTS } from '@/configs/lessons-export.config';
import useCalendarSearchParams from '@/hooks/calendar/useCalendarSearchParams';
import useLessonsFiltersParams from '@/hooks/lessons/useLessonsFiltersParams';
import { toLessonsParams } from '@/lib/lessons-filters';
import { getCalendarRange, nextHourLessonDraft, slotToLessonDraft } from '@/lib/lessons-calendar';
import { isLessonsExportView } from '@/lib/lessons-export';
import type { ILesson, ILessonDraft } from '@/interfaces/lessons/lesson';
import type { ILessonsBrowserProps } from '@/interfaces/lessons/filters';
import type { IExportPeriod } from '@/interfaces/lessons/export';
import { LuPlus } from 'react-icons/lu';
import Button from '@/components/ui/Button';
import Switch from '@/components/ui/Switch';
import LessonFormModal from '../LessonFormModal';
import LessonsExportModal from '../LessonsExportModal';
import LessonsToolbar from '../LessonsToolbar';
import LessonsTable from '../LessonsTable';
import QuerySyncedCalendar from '../QuerySyncedCalendar';

import styles from './styles.module.scss';

type TFormState = { isOpen: boolean; draft: ILessonDraft | null; lesson: ILesson | null };

const LessonsBrowser = ({ view, mode = 'calendar', canEdit = true, }: ILessonsBrowserProps) => {
  const { t, } = useTranslation('lessons');
  const { filters: filterKeys, source, } = LESSONS_VIEWS[view];
  const canCreate = !!LESSONS_VIEWS[view].canCreate && canEdit;
  // the draft / lesson is kept after closing so the modal keeps its content during the exit animation
  const [form, setForm] = useState<TFormState>({ isOpen: false, draft: null, lesson: null, });
  const openForm = (draft: ILessonDraft) => setForm({ isOpen: true, draft, lesson: null, });
  const openEdit = canEdit ? (lesson: ILesson) => setForm({ isOpen: true, draft: null, lesson, }) : undefined;
  const { filters, search, setFilters, setSearch, } = useLessonsFiltersParams(filterKeys);
  const [includePast, setIncludePast] = useState(false);
  const exportView = isLessonsExportView(view) ? view : null;
  const [isExportOpen, setIsExportOpen] = useState(false);
  const { date: calendarDate, view: calendarView, } = useCalendarSearchParams();
  const visiblePeriod = useMemo((): IExportPeriod | null => {
    if (mode !== 'calendar') return null;
    const { dateFrom, dateTo, } = getCalendarRange(calendarDate, calendarView);
    return { from: new Date(dateFrom), to: new Date(dateTo), };
  }, [mode, calendarDate, calendarView]);

  const listParams = useMemo(() => ({
    ...toLessonsParams(filters, search),
    ...(includePast ? {} : { dateFrom: dayjs().startOf('day').toISOString(), }),
  }), [filters, search, includePast]);

  // back to the first page whenever the query changes, without an effect
  const paramsKey = JSON.stringify(listParams);
  const [pageState, setPageState] = useState({ key: paramsKey, page: 1, });
  const page = pageState.key === paramsKey ? pageState.page : 1;

  return (
    <div className={styles.browser}>
      <LessonsToolbar
        filterKeys={filterKeys}
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onFiltersApply={setFilters}
        onExport={exportView ? () => setIsExportOpen(true) : undefined}
      >
        {mode === 'list' && (
          <Switch
            checked={includePast}
            onChange={setIncludePast}
            label={t('listMode.includePast')}
          />
        )}
        {canCreate && (
          <Button
            leftIcon={<LuPlus />}
            onClick={() => openForm(nextHourLessonDraft())}
            className={styles['create-button']}
          >
            {t('addLesson')}
          </Button>
        )}
      </LessonsToolbar>
      {mode === 'calendar'
        ? (
          <QuerySyncedCalendar
            view={view}
            filters={filters}
            search={search}
            onSlotSelect={canCreate ? (slot) => openForm(slotToLessonDraft(slot)) : undefined}
            onEdit={openEdit}
          />
        )
        : (
          <LessonsTable
            view={view}
            params={listParams}
            page={page}
            onPageChange={(next) => setPageState({ key: paramsKey, page: next, })}
            onEdit={openEdit}
          />
        )}
      <LessonFormModal
        isOpen={form.isOpen}
        draft={form.draft}
        lesson={form.lesson}
        source={source}
        isDepartmentLesson={view === 'department'}
        onClose={() => setForm((prev) => ({ ...prev, isOpen: false, }))}
      />
      {exportView && (
        <LessonsExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          view={exportView}
          kinds={LESSONS_EXPORTS[exportView].kinds}
          filterKeys={filterKeys}
          filters={filters}
          search={search}
          visiblePeriod={visiblePeriod}
        />
      )}
    </div>
  );
}

export default LessonsBrowser;
