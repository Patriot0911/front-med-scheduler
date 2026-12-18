import { ButtonHTMLAttributes } from 'react';

export type TIconButtonTone = 'default' | 'danger';

export interface IIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  tone?: TIconButtonTone;
};
