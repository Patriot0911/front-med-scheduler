import type { ReactNode } from 'react';
import type { TDictionaryView } from './tables';

export interface IDictionaryTabItemProps {
  title: string;
  icon: ReactNode;
  isActive: boolean;
};

export interface IDictionaryToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  addLabel: string;
  canManage: boolean;
  onCreate: () => void;
};

export interface IDictionaryViewSwitchProps {
  value: TDictionaryView;
  onChange: (view: TDictionaryView) => void;
};
