'use client';

import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { LuRefreshCw } from 'react-icons/lu';
import { cn } from '@/lib/cn';
import type { IFlipStatCardProps } from '@/interfaces/overview/stats';
import StatCard from '../StatCard';

import styles from './styles.module.scss';

/**
 * Two StatCards back to back. A mouse flips it on hover; touch flips it by a tap on the card (when the
 * side itself is not a button) or the corner button; the keyboard — by the corner button. The hidden
 * side is inert, so a click or Tab only reaches the visible one.
 */
const FlipStatCard = ({ front, back, flipLabel, size, className, }: IFlipStatCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const pointerTypeRef = useRef<string>('mouse');

  const hover = (event: PointerEvent, flipped: boolean) => {
    if (event.pointerType === 'mouse') setIsFlipped(flipped);
  };

  const tap = (event: MouseEvent) => {
    if (pointerTypeRef.current === 'mouse') return;
    if ((event.target as Element).closest('button')) return;
    setIsFlipped((prev) => !prev);
  };

  return (
    <div
      className={cn(styles.flip, className)}
      data-flipped={isFlipped}
      onPointerDown={(event) => { pointerTypeRef.current = event.pointerType; }}
      onPointerEnter={(event) => hover(event, true)}
      onPointerLeave={(event) => hover(event, false)}
      onClick={tap}
    >
      <div className={styles.inner}>
        <div className={cn(styles.face, styles.front)} inert={isFlipped} aria-hidden={isFlipped}>
          <StatCard {...front} size={size} />
        </div>
        <div className={cn(styles.face, styles.back)} inert={!isFlipped} aria-hidden={!isFlipped}>
          <StatCard {...back} size={size} />
        </div>
      </div>
      <button
        type={'button'}
        className={styles.toggle}
        aria-label={flipLabel}
        title={flipLabel}
        aria-pressed={isFlipped}
        onClick={() => setIsFlipped((prev) => !prev)}
      >
        <LuRefreshCw aria-hidden />
      </button>
    </div>
  );
};

export default FlipStatCard;
