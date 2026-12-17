'use client';

import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import type { IMaterialLinkModalProps } from '@/interfaces/materials/components';
import type { IMaterialLinkTarget } from '@/interfaces/materials/material';
import type { ITabItem } from '@/interfaces/ui/tabs';
import useUsableDisciplinesQuery from '@/hooks/queries/disciplines/useUsableDisciplinesQuery';
import useDisciplinesDictionaryQuery from '@/hooks/queries/dictionaries/useDisciplinesDictionaryQuery';
import useCreatedMeetingsQuery from '@/hooks/queries/meetings/useCreatedMeetingsQuery';
import useAdminMeetingsQuery from '@/hooks/queries/meetings/useAdminMeetingsQuery';
import useLinkMaterialMutation from '@/hooks/mutations/materials/useLinkMaterialMutation';
import useUnlinkMaterialMutation from '@/hooks/mutations/materials/useUnlinkMaterialMutation';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import dayjs from '@/lib/dayjs';
import { formatDisciplineLabel } from '@/lib/disciplines';
import { getErrorMessage } from '@/lib/errors';
import { isLinkedTo } from '@/lib/materials';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import Loading from '@/components/ui/Loading';
import MaterialLinks from '../MaterialLinks';
import MaterialsToolbar from '../MaterialsToolbar';

import styles from './styles.module.scss';

type TTargetType = 'discipline' | 'meeting';

interface ITargetOption {
  id: string;
  label: string;
};

const MEETINGS_PAGE_SIZE = 20;

/** Links a material to a discipline or a meeting (lessons are linked from the lesson's details) and shows its current links */
const MaterialLinkModal = ({ isOpen, onClose, source, material, readOnly, }: IMaterialLinkModalProps) => {
  const { t, } = useTranslation(['materials', 'common']);
  const [type, setType] = useState<TTargetType>('discipline');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const isTeacher = source === 'teacher';

  const linkMutation = useLinkMaterialMutation(source);
  const unlinkMutation = useUnlinkMaterialMutation(source);
  const isPending = linkMutation.isPending || unlinkMutation.isPending;

  const usable = useUsableDisciplinesQuery(isOpen && isTeacher && type === 'discipline');
  const dictionary = useDisciplinesDictionaryQuery(isOpen && !isTeacher && type === 'discipline');
  const meetingParams = { page: 1, pageSize: MEETINGS_PAGE_SIZE, ...(debouncedSearch ? { search: debouncedSearch, } : {}), };
  const created = useCreatedMeetingsQuery(meetingParams, isOpen && isTeacher && type === 'meeting');
  const adminMeetings = useAdminMeetingsQuery(meetingParams, isOpen && !isTeacher && type === 'meeting');

  const query = type === 'discipline' ? (isTeacher ? usable : dictionary) : (isTeacher ? created : adminMeetings);

  const options = useMemo((): ITargetOption[] => {
    if (type === 'discipline') {
      const needle = debouncedSearch.toLowerCase();
      return ((isTeacher ? usable.data : dictionary.data) ?? [])
        .map(({ id, name, departmentName, }) => ({ id, label: formatDisciplineLabel(name, departmentName), }))
        .filter(({ label, }) => !needle || label.toLowerCase().includes(needle));
    }
    return ((isTeacher ? created.data : adminMeetings.data)?.items ?? [])
      .map(({ id, title, date, }) => ({ id, label: `${title} · ${dayjs(date).format('D MMM YYYY, HH:mm')}`, }));
  }, [type, debouncedSearch, isTeacher, usable.data, dictionary.data, created.data, adminMeetings.data]);

  const tabs: ITabItem<TTargetType>[] = [
    { key: 'discipline', data: 'discipline', label: t('links.discipline'), },
    { key: 'meeting', data: 'meeting', label: t('links.meeting'), },
  ];

  const renderOptions = () => {
    if (query.isLoading) return <Loading />;
    if (query.error && !query.data) return <p className={styles.error}>{t('loadFailed', { error: getErrorMessage(query.error), })}</p>;
    if (!options.length) return <p className={styles.empty}>{t('linkModal.empty')}</p>;
    return (
      <ul className={styles.options}>
        {options.map((option) => {
          const target: IMaterialLinkTarget = { type, targetId: option.id, };
          const isLinked = !!material && isLinkedTo(material, target);
          return (
            <li key={option.id} className={styles.option}>
              <span className={styles['option-label']}>{option.label}</span>
              {isLinked
                ? <span className={styles.linked}>{t('linkModal.linked')}</span>
                : (
                  <Button
                    size={'sm'}
                    variant={'secondary'}
                    disabled={isPending}
                    onClick={() => material && linkMutation.mutate({ materialId: material.id, target, })}
                  >
                    {t('picker.link')}
                  </Button>
                )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={'lg'}>
      <Modal.Header title={t('linkModal.title')} description={material?.title} />
      <Modal.Content>
        {material && (
          <div className={styles.content}>
            <div className={styles.current}>
              <span className={styles['section-title']}>{t('linkModal.current')}</span>
              <MaterialLinks
                item={material}
                disabled={isPending}
                onUnlink={readOnly ? undefined : (target) => unlinkMutation.mutate({ materialId: material.id, target, })}
              />
            </div>

            {!readOnly && <div className={styles.add}>
              <span className={styles['section-title']}>{t('linkModal.add')}</span>
              <Tabs<TTargetType> items={tabs} value={type} onChange={setType} aria-label={t('linkModal.add')} />
              <MaterialsToolbar search={search} onSearchChange={setSearch} />
              {renderOptions()}
            </div>}
          </div>
        )}
      </Modal.Content>
      <Modal.Footer>
        <Button className={'flex-1'} variant={'secondary'} onClick={onClose}>
          {t('common:actions.close')}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default MaterialLinkModal;
