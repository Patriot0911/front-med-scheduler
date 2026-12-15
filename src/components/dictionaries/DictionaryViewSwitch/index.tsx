'use client';

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LuCalendarDays, LuTable } from 'react-icons/lu';
import type { IDictionaryViewSwitchProps } from '@/interfaces/dictionaries/dictionary-tab';
import type { TDictionaryView } from '@/interfaces/dictionaries/tables';
import type { ITabItem } from '@/interfaces/ui/tabs';
import Tabs from '@/components/ui/Tabs';

import styles from './styles.module.scss';

const VIEW_ICONS: Record<TDictionaryView, ReactNode> = {
  table: <LuTable />,
  calendar: <LuCalendarDays />,
};

const DictionaryViewSwitch = ({ value, onChange, }: IDictionaryViewSwitchProps) => {
  const { t, } = useTranslation('dictionaries');
  const views = (Object.keys(VIEW_ICONS) as TDictionaryView[]).map((key): ITabItem<TDictionaryView> => {
    const label = t(`views.${key}`);
    return { key, data: key, label, render: <span className={styles.item}>{VIEW_ICONS[key]}{label}</span>, };
  });

  return (
    <Tabs
      items={views}
      value={value}
      onChange={onChange}
      variant={'tiles'}
    />
  );
};

export default DictionaryViewSwitch;
