'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { LuCircleAlert, LuTriangleAlert } from 'react-icons/lu';
import type { ISemesterSaveReviewProps, TAttachMode } from '@/interfaces/dictionaries/semester-modals';
import type { ITabItem } from '@/interfaces/ui/tabs';
import { formatSemesterDay } from '@/lib/semesters';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import SemesterLessonsList from '../SemesterLessonsList';

import styles from './styles.module.scss';

const ATTACH_MODES: TAttachMode[] = ['all', 'selected', 'none'];

/**
 * What saving a semester period collides with or affects (`POST /semesters/preview`): overlapping semesters block
 * the save, linked lessons left outside the period are a warning, lessons without a semester inside it may be linked.
 * Remount it for every preview so the choice starts fresh.
 */
const SemesterSaveReview = ({
  isOpen,
  onClose,
  preview,
  isPending,
  onConfirm,
  changes,
  canAttach = true,
}: ISemesterSaveReviewProps) => {
  const { t, } = useTranslation(['dictionaries', 'common']);
  const [attachMode, setAttachMode] = useState<TAttachMode>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const overlaps = preview?.overlaps ?? [];
  const outside = preview?.lessonsOutside ?? { items: [], count: 0, };
  const unassigned = canAttach && preview?.unassignedInside ? preview.unassignedInside : { items: [], count: 0, };
  const isBlocked = overlaps.length > 0;
  const isSelectionEmpty = unassigned.count > 0 && attachMode === 'selected' && selectedIds.length === 0;

  const confirm = () => {
    if (unassigned.count === 0 || attachMode === 'none') {
      onConfirm();
    } else if (attachMode === 'all') {
      onConfirm({ mode: 'all', });
    } else {
      onConfirm({ mode: 'selected', lessonIds: selectedIds, });
    }
  };

  const attachTabs = ATTACH_MODES.map((key): ITabItem<TAttachMode> => ({
    key,
    data: key,
    label: t(`semesters.review.attachModes.${key}`, { count: unassigned.count, }),
  }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} isLoading={isPending} size={'md'}>
      <Modal.FormBody
        onSubmit={(e) => {
          e.preventDefault();
          // the portal still bubbles through the React tree: keep the submit away from the semester form
          e.stopPropagation();
          if (!isBlocked && !isSelectionEmpty) confirm();
        }}
      >
        <Modal.Header title={t('semesters.review.title')} description={t('semesters.review.description')} />
        <Modal.Content>
          <div className={styles.sections}>
            {changes && changes.length > 0 && (
              <section className={styles.block}>
                <h3 className={styles.title}>{t('semesters.review.changesTitle')}</h3>
                <ul className={styles.changes}>
                  {changes.map(({ id, name, from, to, summary, }) => (
                    <li key={id}>
                      {t('semesters.review.change', {
                        name,
                        from: t('semesters.calendar.period', {
                          dateFrom: formatSemesterDay(from.dateFrom),
                          dateTo: formatSemesterDay(from.dateTo),
                        }),
                        to: t('semesters.calendar.period', {
                          dateFrom: formatSemesterDay(to.dateFrom),
                          dateTo: formatSemesterDay(to.dateTo),
                        }),
                      })}
                      <span className={styles.summary}>{summary}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {isBlocked && (
              <section className={styles.error}>
                <h3 className={styles.title}><LuCircleAlert />{t('semesters.review.overlapsTitle')}</h3>
                <p className={styles.text}>{t('semesters.review.overlapsText')}</p>
                <ul className={styles.overlaps}>
                  {overlaps.map((semester) => (
                    <li key={semester.id}>
                      {t('semesters.review.period', {
                        name: semester.name,
                        dateFrom: formatSemesterDay(semester.dateFrom),
                        dateTo: formatSemesterDay(semester.dateTo),
                      })}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!isBlocked && outside.count > 0 && (
              <section className={styles.warning}>
                <h3 className={styles.title}>
                  <LuTriangleAlert />
                  {t('semesters.review.outsideTitle', { count: outside.count, })}
                </h3>
                <p className={styles.text}>{t('semesters.review.outsideText')}</p>
                <SemesterLessonsList items={outside.items} total={outside.count} />
              </section>
            )}

            {!isBlocked && unassigned.count > 0 && (
              <section className={styles.block}>
                <h3 className={styles.title}>{t('semesters.review.attachTitle')}</h3>
                <p className={styles.text}>{t('semesters.review.attachText', { count: unassigned.count, })}</p>
                <Tabs<TAttachMode>
                  items={attachTabs}
                  value={attachMode}
                  onChange={setAttachMode}
                  variant={'tiles'}
                  className={styles.modes}
                />
                {attachMode !== 'none' && (
                  <SemesterLessonsList
                    items={unassigned.items}
                    total={unassigned.count}
                    {...(attachMode === 'selected' ? { selectedIds, onSelectedChange: setSelectedIds, } : {})}
                  />
                )}
              </section>
            )}
          </div>
        </Modal.Content>
        <Modal.Footer>
          <Button className={'flex-1'} variant={'secondary'} onClick={onClose} disabled={isPending}>
            {isBlocked && !changes ? t('semesters.review.back') : t('common:actions.cancel')}
          </Button>
          {!isBlocked && (
            <Button type={'submit'} className={'flex-1'} isLoading={isPending} disabled={isPending || isSelectionEmpty}>
              {outside.count > 0 ? t('semesters.review.continueAnyway') : t('semesters.review.save')}
            </Button>
          )}
        </Modal.Footer>
      </Modal.FormBody>
    </Modal>
  );
};

export default SemesterSaveReview;
