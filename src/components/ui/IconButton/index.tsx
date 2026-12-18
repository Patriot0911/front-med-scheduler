import { cn } from '@/lib/cn';
import type { IIconButtonProps } from '@/interfaces/ui/icon-button';

import styles from './styles.module.scss';

const IconButton = ({ tone = 'default', type = 'button', title, className, children, ...props }: IIconButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      title={title ?? props['aria-label']}
      className={cn(styles.button, styles[tone], className)}
    >
      {children}
    </button>
  );
};

export default IconButton;
