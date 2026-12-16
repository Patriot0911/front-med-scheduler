import { ReactNode } from 'react';

export interface ITabItem<T extends string = string> {
  key: string;
  data: T;
  label: string;
  /** Shown before the label when the item has no custom render */
  icon?: ReactNode;
  isDisabled?: boolean | (() => boolean);
  /** Why the tab is disabled; shown as its tooltip */
  disabledReason?: string;
  render?: ((item: T) => ReactNode) | ReactNode;
};

export type TTabsVariant = 'tiles' | 'underline';

export interface ITabsProps<T extends string = string> {
  items: ITabItem<T>[];
  value: string;
  onChange: (value: T) => void;
  renderItem?: (item: ITabItem<T>) => ReactNode;
  variant?: TTabsVariant;
  /** The tabs share the whole width of the container equally */
  isStretched?: boolean;
  /** Below `sm` items with an icon show only it; the label stays as the tooltip and for screen readers */
  collapseLabels?: boolean;
  'aria-label'?: string;
  className?: string;
};
