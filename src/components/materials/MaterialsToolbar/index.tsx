'use client';

import { useTranslation } from 'react-i18next';
import { LuPlus, LuSearch, LuX } from 'react-icons/lu';
import type { IMaterialsSectionToolbarProps } from '@/interfaces/materials/components';
import { cn } from '@/lib/cn';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import FiltersButton from '@/components/ui/FiltersButton';

import styles from './styles.module.scss';

const MaterialsToolbar = ({
  search,
  onSearchChange,
  onCreate,
  onFiltersOpen,
  activeFiltersCount = 0,
  children,
}: IMaterialsSectionToolbarProps) => {
  const { t, } = useTranslation('materials');

  return (
    <div className={cn(styles.toolbar, 'fields-compact')}>
      <div className={styles.search}>
        <Input
          name={'materials-search'}
          value={search}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchLabel')}
          maxLength={100}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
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
};

export default MaterialsToolbar;
