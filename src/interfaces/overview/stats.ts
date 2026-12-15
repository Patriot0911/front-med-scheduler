import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import type { ParseKeys, TFunction } from 'i18next';
import type { IOverviewRoleStats, IOverviewStats } from '../stats/overview';

export type TStatCardState = 'loading' | 'ready' | 'empty' | 'soon' | 'error';

export type TStatCardColor = 'primary' | 'accent' | 'success' | 'warning';

/** `adaptive` — compact below `md`, by media query */
export type TStatCardSize = 'default' | 'compact' | 'adaptive';

export interface IStatCardBadge {
  icon: IconType;
  label: string;
};

export interface IStatCardProps {
  state: TStatCardState;
  title: string;
  icon: IconType;
  color: TStatCardColor;
  value?: ReactNode;
  /** A phrase instead of a number (e.g. relative time): a smaller font */
  isValueCompact?: boolean;
  caption?: ReactNode;
  /** 0…1, a bar under the value */
  progress?: number;
  /** The text of the empty / soon / error states */
  message?: string;
  /** A label in the top corner, e.g. the role of a personal card */
  badge?: IStatCardBadge;
  size?: TStatCardSize;
  onClick?: () => void;
  isBusy?: boolean;
  ariaLabel?: string;
  className?: string;
};

export interface IFlipStatCardProps {
  front: IStatCardProps;
  back: IStatCardProps;
  flipLabel: string;
  size?: TStatCardSize;
  className?: string;
};

export interface IOverviewStatContent {
  value: ReactNode;
  caption?: ReactNode;
  progress?: number;
};

export interface IOverviewStatContext {
  t: TFunction<'overview'>;
  now: number;
};

export type TOverviewStatKey =
  | 'semesterLessons'
  | 'studentGroups'
  | 'nextLesson'
  | 'weekLessons'
  | 'semesterProgress'
  | 'teachers';

interface IOverviewStatConfigBase {
  key: TOverviewStatKey;
  icon: IconType;
  color: TStatCardColor;
  titleKey: ParseKeys<'overview'>;
  emptyKey?: ParseKeys<'overview'>;
  status: 'active' | 'soon';
  isValueCompact?: boolean;
  /** The place in the grid below `md`, where personal cards go first */
  mobileOrder: number;
};

export interface IOverviewGeneralStatConfig extends IOverviewStatConfigBase {
  kind: 'general';
  /** `null` — the empty state */
  render: (stats: IOverviewStats, context: IOverviewStatContext) => IOverviewStatContent | null;
};

/** A card for each role of the user (teacher side first, then student) */
export interface IOverviewPersonalStatConfig extends IOverviewStatConfigBase {
  kind: 'personal';
  render: (stats: IOverviewRoleStats, context: IOverviewStatContext) => IOverviewStatContent | null;
  getLessonId?: (stats: IOverviewRoleStats) => string | null;
};

export type TOverviewStatConfig = IOverviewGeneralStatConfig | IOverviewPersonalStatConfig;

export interface ISemesterProgress {
  week: number;
  weeks: number;
  /** Days after today up to `dateTo` */
  daysLeft: number;
  /** 0…1, days passed including today */
  progress: number;
};
