'use client';

import { useTranslation } from 'react-i18next';
import { LuExternalLink } from 'react-icons/lu';
import type { IMaterialLinkProps } from '@/interfaces/materials/components';
import { getUrlHostname, toSafeExternalHref } from '@/lib/external-links';

import styles from './styles.module.scss';

const MaterialLink = ({ title, url, }: IMaterialLinkProps) => {
  const { t, } = useTranslation('materials');
  const href = toSafeExternalHref(url);
  const hostname = getUrlHostname(url);

  return (
    <span className={styles.link}>
      {href
        ? (
          <a className={styles.title} href={href} target={'_blank'} rel={'noopener noreferrer'}>
            {title}
            <LuExternalLink className={styles.icon} aria-hidden />
          </a>
        )
        : <span className={styles.title} title={t('unsafeLink')}>{title}</span>}
      {hostname && <span className={styles.hostname}>{hostname}</span>}
    </span>
  );
};

export default MaterialLink;
