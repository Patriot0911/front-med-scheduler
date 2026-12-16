import { cn } from '@/lib/cn';
import type { IEmptyStateProps } from '@/interfaces/ui/empty-state';

import styles from './styles.module.scss';

const EmptyState = ({ icon, title, description, action, className, ...props }: IEmptyStateProps) => {
  return (
    <div {...props} className={cn(styles.container, className)}>
      <div className={styles.illustration} aria-hidden>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.text}>
        <p className={styles.title}>{title}</p>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
};

export default EmptyState;
