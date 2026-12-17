'use client';

import { useTranslation } from 'react-i18next';
import { LuVideo } from 'react-icons/lu';
import type { IMeetingJoinLinkProps } from '@/interfaces/meetings/components';
import { getUrlHostname, toSafeExternalHref } from '@/lib/external-links';
import { cn } from '@/lib/cn';

import styles from './styles.module.scss';

const MeetingJoinLink = ({ url, className, }: IMeetingJoinLinkProps) => {
  const { t, } = useTranslation('meetings');
  const href = toSafeExternalHref(url);
  const hostname = getUrlHostname(url);

  return (
    <span className={cn(styles.join, className)}>
      {href
        ? (
          <a className={styles.link} href={href} target={'_blank'} rel={'noopener noreferrer'}>
            <LuVideo aria-hidden />
            {t('join')}
          </a>
        )
        : <span className={styles.unsafe}>{t('joinUnsafe')}</span>}
      {hostname && <span className={styles.hostname}>{hostname}</span>}
    </span>
  );
};

export default MeetingJoinLink;
