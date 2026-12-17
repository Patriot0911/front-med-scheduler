'use client';

import { useTranslation } from 'react-i18next';
import { LuLink, LuPencil, LuTrash2 } from 'react-icons/lu';
import type { IMaterialItemProps } from '@/interfaces/materials/components';
import dayjs from '@/lib/dayjs';
import { cn } from '@/lib/cn';
import MaterialLink from '../MaterialLink';
import MaterialLinks from '../MaterialLinks';

import styles from './styles.module.scss';

const MaterialItem = ({ item, showLinks, onEdit, onDelete, onLink, onUnlink, actions, }: IMaterialItemProps) => {
  const { t, } = useTranslation('materials');
  const date = dayjs(item.updatedAt).format('D MMM YYYY');
  const hasActions = !!onLink || (item.canEdit && (!!onEdit || !!onDelete)) || !!actions;

  return (
    <li className={styles.item}>
      <div className={styles.main}>
        <MaterialLink title={item.title} url={item.url} />
        {item.description && <p className={styles.description}>{item.description}</p>}
        <span className={styles.meta}>
          {t('addedBy', { name: item.createdByTeacherName ?? t('noAuthor'), date, })}
        </span>
        {showLinks && (
          <MaterialLinks item={item} onUnlink={onUnlink && ((target) => onUnlink(item, target))} />
        )}
      </div>
      {hasActions && (
        <div className={styles.actions}>
          {onLink && (
            <button
              type={'button'}
              className={styles.action}
              aria-label={t('linkAction')}
              title={t('linkAction')}
              onClick={() => onLink(item)}
            >
              <LuLink />
            </button>
          )}
          {item.canEdit && onEdit && (
            <button
              type={'button'}
              className={styles.action}
              aria-label={t('edit')}
              title={t('edit')}
              onClick={() => onEdit(item)}
            >
              <LuPencil />
            </button>
          )}
          {item.canEdit && onDelete && (
            <button
              type={'button'}
              className={cn(styles.action, styles['action__danger'])}
              aria-label={t('delete')}
              title={t('delete')}
              onClick={() => onDelete(item)}
            >
              <LuTrash2 />
            </button>
          )}
          {actions}
        </div>
      )}
    </li>
  );
};

export default MaterialItem;
