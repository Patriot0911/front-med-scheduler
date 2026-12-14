'use client';

import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useState } from 'react';
import { LuDownload, LuFilter, LuSearch, LuX } from 'react-icons/lu';
import { cn } from '@/lib/cn';
import { countActiveFilters } from '@/lib/lessons-filters';
import useDebouncedValue from '@/hooks/shared/useDebouncedValue';
import type { ILessonsToolbarProps } from '@/interfaces/lessons/filters';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import LessonsFiltersModal from '../LessonsFiltersModal';

import styles from './styles.module.scss';

const LessonsToolbar = ({
  filterKeys,
  search,
  onSearchChange,
  filters,
  onFiltersApply,
  onExport,
  children,
}: ILessonsToolbarProps) => {
  const { t, } = useTranslation(['lessons', 'export']);
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput.trim());
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const activeCount = countActiveFilters(filters, filterKeys);
  const closeFilters = useCallback(() => setIsFiltersOpen(false), []);

  useEffect(() => {
    if (debouncedSearch !== search) {
      onSearchChange(debouncedSearch);
    }
  }, [debouncedSearch, search, onSearchChange]);

  return (
    <div className={cn(styles.toolbar, 'fields-compact')}>
      <div className={styles.row}>
        <div className={styles.search}>
          <Input
            name={'lessons-search'}
            value={searchInput}
            placeholder={t('toolbar.searchPlaceholder')}
            aria-label={t('toolbar.searchLabel')}
            onChange={(e) => setSearchInput(e.target.value)}
            icon={searchInput ? <LuX /> : <LuSearch />}
            onIconClick={() => setSearchInput('')}
            hideErrorMessage
          />
        </div>
        <Button
          variant={activeCount > 0 ? 'primary' : 'secondary'}
          leftIcon={<LuFilter />}
          aria-haspopup={'dialog'}
          onClick={() => setIsFiltersOpen(true)}
          className={styles['filters-button']}
        >
          {t('toolbar.filters')}
          {activeCount > 0 && <span className={styles.count}>{activeCount}</span>}
        </Button>
        {onExport && (
          <Button
            variant={'secondary'}
            leftIcon={<LuDownload />}
            aria-haspopup={'dialog'}
            onClick={onExport}
            className={styles['filters-button']}
          >
            {t('export:toolbar.export')}
          </Button>
        )}
        {children}
      </div>
      <LessonsFiltersModal
        isOpen={isFiltersOpen}
        onClose={closeFilters}
        filterKeys={filterKeys}
        filters={filters}
        onApply={onFiltersApply}
      />
    </div>
  );
}

export default LessonsToolbar;
