'use client';

import { LuFileText } from 'react-icons/lu';
import type { IMaterialsCompactListProps } from '@/interfaces/materials/components';
import MaterialLink from '../MaterialLink';

import styles from './styles.module.scss';

const MaterialsCompactList = ({ items, }: IMaterialsCompactListProps) => {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.item}>
          <LuFileText className={styles.icon} aria-hidden />
          {item.url
            ? <MaterialLink title={item.title} url={item.url} />
            : <span className={styles.title}>{item.title}</span>}
        </li>
      ))}
    </ul>
  );
};

export default MaterialsCompactList;
