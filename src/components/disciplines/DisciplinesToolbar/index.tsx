'use client';

import { useTranslation } from 'react-i18next';
import { LuPlus, LuSearch, LuX } from 'react-icons/lu';
import type { IDisciplinesToolbarProps } from '@/interfaces/disciplines/components';
import { cn } from '@/lib/cn';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

import styles from './styles.module.scss';

const DisciplinesToolbar = ({ search, onSearchChange, onCreate, }: IDisciplinesToolbarProps) => {
  const { t, } = useTranslation('disciplines');

  return (
    <div className={cn(styles.toolbar, 'fields-compact')}>
      <div className={styles.search}>
        <Input
          name={'disciplines-search'}
          value={search}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchLabel')}
          onChange={(e) => onSearchChange(e.target.value)}
          icon={search ? <LuX /> : <LuSearch />}
          onIconClick={() => onSearchChange('')}
          hideErrorMessage
        />
      </div>
      <Button leftIcon={<LuPlus />} onClick={onCreate} className={styles['create-button']}>
        {t('add')}
      </Button>
    </div>
  );
}

export default DisciplinesToolbar;
