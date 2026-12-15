import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { IStatCardProps } from '@/interfaces/overview/stats';

import styles from './styles.module.scss';

const StatCard = ({
  state,
  title,
  icon: Icon,
  color,
  value,
  isValueCompact = false,
  caption,
  progress,
  message,
  badge,
  size = 'default',
  onClick,
  isBusy = false,
  ariaLabel,
  className,
}: IStatCardProps) => {
  const isReady = state === 'ready';
  const isClickable = isReady && !!onClick;
  const BadgeIcon = badge?.icon;
  const percent = progress === undefined ? null : Math.round(Math.min(Math.max(progress, 0), 1) * 100);

  const content: ReactNode = (
    <>
      <Icon className={styles['bg-icon']} aria-hidden />
      <span className={styles.header}>
        <span className={styles['badge-icon']} aria-hidden><Icon /></span>
        <span className={styles.title}>{title}</span>
        {badge && BadgeIcon && (
          <span className={styles.badge}>
            <BadgeIcon aria-hidden />
            <span className={styles['badge-label']}>{badge.label}</span>
          </span>
        )}
      </span>
      {state === 'loading'
        ? (
          <span className={styles.skeleton} aria-hidden>
            <span className={cn(styles['skeleton-bar'], styles['skeleton-value'])} />
            <span className={styles['skeleton-bar']} />
          </span>
        )
        : (
          <>
            <span className={cn(styles.value, isValueCompact && isReady && styles['value--compact'])}>
              {isReady ? value : '—'}
            </span>
            {isReady && percent !== null && (
              <span
                className={styles.progress}
                role={'progressbar'}
                aria-label={title}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <span className={styles['progress-fill']} style={{ width: `${percent}%`, }} />
              </span>
            )}
            <span className={cn(styles.caption, state === 'error' && styles['caption--error'])}>
              {isReady ? caption : message}
            </span>
          </>
        )}
    </>
  );

  const classes = cn(styles.card, styles[color], styles[size], isClickable && styles.clickable, className);

  if (isClickable) {
    return (
      <button
        type={'button'}
        className={classes}
        data-state={state}
        aria-label={ariaLabel}
        aria-busy={isBusy}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={classes} data-state={state} aria-busy={state === 'loading'}>
      {content}
    </div>
  );
};

export default StatCard;
