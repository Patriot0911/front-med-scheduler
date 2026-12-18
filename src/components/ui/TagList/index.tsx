import { cn } from '@/lib/cn';
import type { ITagListProps } from '@/interfaces/ui/tag-list';

import styles from './styles.module.scss';

const TagList = ({ items, className, ...props }: ITagListProps) => {
  return (
    <ul {...props} className={cn(styles.list, className)}>
      {items.map((item) => (
        <li key={item.key} className={styles.tag}>{item.label}</li>
      ))}
    </ul>
  );
};

export default TagList;
