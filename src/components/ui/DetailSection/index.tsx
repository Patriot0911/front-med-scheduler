import { cn } from '@/lib/cn';
import type { IDetailSectionProps } from '@/interfaces/ui/detail-section';

import styles from './styles.module.scss';

const DetailSection = ({ label, icon, actions, className, children, ...props }: IDetailSectionProps) => {
  return (
    <section {...props} className={cn(styles.section, className)}>
      <div className={styles.header}>
        <h3 className={styles.label}>
          {icon && <span className={styles.icon} aria-hidden>{icon}</span>}
          {label}
        </h3>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
};

export default DetailSection;
