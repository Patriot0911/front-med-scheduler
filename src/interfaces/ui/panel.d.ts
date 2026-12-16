import { HTMLAttributes } from 'react';

export type TPanelVariant = 'surface' | 'muted';

export interface IPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: TPanelVariant;
};
