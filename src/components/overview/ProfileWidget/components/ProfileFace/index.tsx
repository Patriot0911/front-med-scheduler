import { cn } from '@/lib/cn';
import type { IProfileFaceProps } from '@/interfaces/overview/profile';

import styles from './styles.module.scss';

/** The card of one widget side; sections place themselves by `data-section` */
const ProfileFace = ({ color, icon: Icon, action, children, }: IProfileFaceProps) => (
  <div className={cn(styles.face, styles[color])} data-has-action={!!action}>
    {Icon && <Icon className={styles['bg-icon']} aria-hidden />}
    {action && <div className={styles.action}>{action}</div>}
    {children}
  </div>
);

export default ProfileFace;
