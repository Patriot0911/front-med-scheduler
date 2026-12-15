'use client';

import type { ISemesterBoundaryHandleProps } from '@/interfaces/dictionaries/semester-editor';

import styles from './styles.module.scss';

const SemesterBoundaryHandle = ({
  semesterId,
  edge,
  label,
  hint,
  isActive,
  onPointerDown,
  onKeyDown,
}: ISemesterBoundaryHandleProps) => (
  <span
    role={'button'}
    tabIndex={0}
    aria-label={label}
    data-handle={`${semesterId}:${edge}`}
    data-edge={edge}
    data-active={isActive || undefined}
    className={styles.handle}
    onPointerDown={onPointerDown}
    onKeyDown={onKeyDown}
  >
    {hint && <span className={styles.hint} aria-hidden>{hint}</span>}
  </span>
);

export default SemesterBoundaryHandle;
