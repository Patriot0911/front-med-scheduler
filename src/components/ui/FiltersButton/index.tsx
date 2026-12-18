import { LuFilter } from 'react-icons/lu';
import type { IFiltersButtonProps } from '@/interfaces/ui/buttons';
import { cn } from '@/lib/cn';
import Button from '../Button';

import styles from './styles.module.scss';

const FiltersButton = ({ count, children, className, ...props }: IFiltersButtonProps) => {
  return (
    <Button
      variant={count > 0 ? 'primary' : 'secondary'}
      leftIcon={<LuFilter />}
      aria-haspopup={'dialog'}
      className={cn(styles.button, className)}
      {...props}
    >
      {children}
      {count > 0 && <span className={styles.count}>{count}</span>}
    </Button>
  );
};

export default FiltersButton;
