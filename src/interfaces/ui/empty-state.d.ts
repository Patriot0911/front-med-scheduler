import { HTMLAttributes, ReactNode } from 'react';

export interface IEmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
};
