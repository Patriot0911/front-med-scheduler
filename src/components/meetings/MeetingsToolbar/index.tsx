'use client';

import { useTranslation } from 'react-i18next';
import { LuPlus, LuSearch, LuX } from 'react-icons/lu';
import type { IMeetingsToolbarProps } from '@/interfaces/meetings/components';
import { cn } from '@/lib/cn';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import FiltersButton from '@/components/ui/FiltersButton';

import styles from './styles.module.scss';

const MeetingsToolbar = ({
  search,
  onSearchChange,
  onCreate,
  onFiltersOpen,
  activeFiltersCount = 0,
  children,
}: IMeetingsToolbarProps) => {
  const { t, } = useTranslation('meetings');

  return (
    <div className={cn(styles.toolbar, 'fields-compact')}>
      <div className={styles.search}>
        <Input
          name={'meetings-search'}
          value={search}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchLabel')}
          maxLength={100}
          onChange={(e) => onSearchChange(e.target.value)}
          icon={search ? <LuX /> : <LuSearch />}
          onIconClick={() => onSearchChange('')}
          hideErrorMessage
        />
      </div>
      {onFiltersOpen && (
        <FiltersButton count={activeFiltersCount} onClick={onFiltersOpen}>
          {t('filters.title')}
        </FiltersButton>
      )}
      {children}
      {onCreate && (
        <Button leftIcon={<LuPlus />} onClick={onCreate} className={styles['create-button']}>
          {t('add')}
        </Button>
      )}
    </div>
  );
}

export default MeetingsToolbar;
