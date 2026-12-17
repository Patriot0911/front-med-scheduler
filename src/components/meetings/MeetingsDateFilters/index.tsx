'use client';

import { useTranslation } from 'react-i18next';
import { LuX } from 'react-icons/lu';
import type { IMeetingsDateFiltersProps } from '@/interfaces/meetings/components';
import DateTimeField from '@/components/ui/DateTimeField';
import Button from '@/components/ui/Button';

import styles from './styles.module.scss';

const MeetingsDateFilters = ({ dateFrom, dateTo, onChange, }: IMeetingsDateFiltersProps) => {
  const { t, } = useTranslation('meetings');

  return (
    <div className={styles.filters}>
      <div className={styles.field}>
        <DateTimeField
          name={'meetings-date-from'}
          label={t('admin.dateFrom')}
          value={dateFrom}
          onChange={(date) => onChange({ dateFrom: date, dateTo, })}
          hideErrorMessage
        />
      </div>
      <div className={styles.field}>
        <DateTimeField
          name={'meetings-date-to'}
          label={t('admin.dateTo')}
          value={dateTo}
          onChange={(date) => onChange({ dateFrom, dateTo: date, })}
          hideErrorMessage
        />
      </div>
      {(dateFrom || dateTo) && (
        <Button variant={'ghost'} leftIcon={<LuX />} onClick={() => onChange({ dateFrom: null, dateTo: null, })}>
          {t('admin.resetDates')}
        </Button>
      )}
    </div>
  );
}

export default MeetingsDateFilters;
