'use client';

import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import { LuCalendar, LuLibrary, LuUsersRound, LuX } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { cn } from '@/lib/cn';
import { formatDisciplineLabel } from '@/lib/disciplines';
import type { IMaterialLinksProps } from '@/interfaces/materials/components';
import type { IMaterialLinkTarget } from '@/interfaces/materials/material';

import styles from './styles.module.scss';

interface IChip {
  key: string;
  icon: ReactNode;
  kind: string;
  label: string;
  canUnlink: boolean;
  target: IMaterialLinkTarget;
};

const MaterialLinks = ({ item, onUnlink, disabled, }: IMaterialLinksProps) => {
  const { t, } = useTranslation('materials');
  const { disciplines, lessons, meetings, } = item.links;

  const chips: IChip[] = [
    ...disciplines.map((link): IChip => ({
      key: `discipline-${link.id}`,
      icon: <LuLibrary />,
      kind: t('links.discipline'),
      label: formatDisciplineLabel(link.name, link.departmentName),
      canUnlink: link.canUnlink,
      target: { type: 'discipline', targetId: link.id, },
    })),
    ...lessons.map((link): IChip => ({
      key: `lesson-${link.id}`,
      icon: <LuCalendar />,
      kind: t('links.lesson'),
      label: [
        link.date && dayjs(link.date).format('D MMM YYYY'),
        link.lessonTypeName,
        link.disciplineName,
        link.lessonGroupName,
      ].filter(Boolean).join(' · '),
      canUnlink: link.canUnlink,
      target: { type: 'lesson', targetId: link.id, },
    })),
    ...meetings.map((link): IChip => ({
      key: `meeting-${link.id}`,
      icon: <LuUsersRound />,
      kind: t('links.meeting'),
      label: `${link.title} · ${dayjs(link.date).format('D MMM YYYY')}`,
      canUnlink: link.canUnlink,
      target: { type: 'meeting', targetId: link.id, },
    })),
  ];

  if (!chips.length && !item.hiddenLinksCount) {
    return <p className={styles.empty}>{t('links.none')}</p>;
  }

  return (
    <ul className={styles.chips}>
      {chips.map((chip) => (
        <li key={chip.key} className={styles.chip} title={chip.kind}>
          <span className={styles.icon} aria-hidden>{chip.icon}</span>
          <span className={styles.label}>{chip.label}</span>
          {onUnlink && chip.canUnlink && (
            <button
              type={'button'}
              className={cn(styles.remove)}
              aria-label={t('links.unlink', { label: chip.label, })}
              title={t('links.unlinkAction')}
              disabled={disabled}
              onClick={() => onUnlink(chip.target)}
            >
              <LuX />
            </button>
          )}
        </li>
      ))}
      {item.hiddenLinksCount > 0 && (
        <li className={cn(styles.chip, styles['chip__hidden'])}>
          {t('links.hidden', { count: item.hiddenLinksCount, })}
        </li>
      )}
    </ul>
  );
};

export default MaterialLinks;
