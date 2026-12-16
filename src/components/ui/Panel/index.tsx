import { cn } from '@/lib/cn';
import type { IPanelProps } from '@/interfaces/ui/panel';

import styles from './styles.module.scss';

const Panel = ({ variant = 'surface', className, children, ...props }: IPanelProps) => {
  return (
    <div {...props} className={cn(styles.panel, styles[variant], className)}>
      {children}
    </div>
  );
};

export default Panel;
