import { HTMLAttributes, ReactNode } from 'react';

export interface IDetailSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  label: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
};
