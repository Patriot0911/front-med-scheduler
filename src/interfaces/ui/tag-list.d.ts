import { HTMLAttributes, ReactNode } from 'react';

export interface ITagListItem {
  key: string;
  label: ReactNode;
};

export interface ITagListProps extends HTMLAttributes<HTMLUListElement> {
  items: ITagListItem[];
};
