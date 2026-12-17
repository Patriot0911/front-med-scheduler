'use client';

import { useTranslation } from 'react-i18next';
import { LuBadgeCheck, LuPencil, LuTrash2 } from 'react-icons/lu';
import type { IMaterialItemProps } from '@/interfaces/disciplines/components';
import dayjs from '@/lib/dayjs';
import { cn } from '@/lib/cn';
import MaterialLink from '../MaterialLink';

import styles from './styles.module.scss';

const MaterialItem = ({ item, onEdit, onDelete, }: IMaterialItemProps) => {
  const { t, } = useTranslation('disciplines');
  const date = dayjs(item.createdAt).format('D MMM YYYY');

  return (
    <li className={styles.item}>
      <div className={styles.main}>
        <MaterialLink title={item.title} url={item.url} />
        {item.description && <p className={styles.description}>{item.description}</p>}
        <span className={styles.meta}>
          {item.createdByTeacherName ? t('materials.addedBy', { name: item.createdByTeacherName, date, }) : date}
        </span>
        {item.approvedAt && (
          <span className={styles.approved}>
            <LuBadgeCheck className={styles['approved-icon']} aria-hidden />
            {t('materials.approvedAt', {
              title: item.approvedAt.title,
              date: dayjs(item.approvedAt.date).format('D MMM YYYY'),
            })}
          </span>
        )}
      </div>
      {item.canEdit && (
        <div className={styles.actions}>
          <button
            type={'button'}
            className={styles.action}
            aria-label={t('materials.edit')}
            title={t('materials.edit')}
            onClick={() => onEdit(item)}
          >
            <LuPencil />
          </button>
          <button
            type={'button'}
            className={cn(styles.action, styles['action__danger'])}
            aria-label={t('materials.delete')}
            title={t('materials.delete')}
            onClick={() => onDelete(item)}
          >
            <LuTrash2 />
          </button>
        </div>
      )}
    </li>
  );
};

export default MaterialItem;
