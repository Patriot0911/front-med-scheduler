import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import type { IAuthUser } from '../auth/user';
import type { IOverviewStudyingStats, IOverviewTeachingStats, TOverviewRole } from '../stats/overview';

export interface IProfileWidgetProps {
  className?: string;
};

export interface IProfileHeaderProps {
  fullName: string;
  role?: TOverviewRole;
  subtitle?: string;
  badges?: string[];
};

export type TProfilePeriod = 'month' | 'year';

export interface IProfileCompletedPeriod {
  period: TProfilePeriod;
  lessons: number;
  /** Only for the teacher side */
  minutes?: number;
};

export interface IProfileCompletedStatsProps {
  title: string;
  periods: IProfileCompletedPeriod[];
};

export interface IProfileFaceProps {
  color: 'primary' | 'accent';
  icon?: IconType;
  children: ReactNode;
};

export interface ITeachingProfileSideProps {
  fullName: string;
  stats: IOverviewTeachingStats;
};

export interface IStudyingProfileSideProps {
  fullName: string;
  stats: IOverviewStudyingStats;
};

export interface IAccountProfileSideProps {
  user: IAuthUser;
};
