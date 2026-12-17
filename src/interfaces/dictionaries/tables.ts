import type { ParseKeys } from 'i18next';
import type { dictionariesConfig } from '@/configs/dictionaries.config';
import type { ITableColumn } from '../ui/table';
import type { IGenericListResponse } from '../shared/generic-response';
import type { IFilterParams } from '../shared/services';
import type { Permission } from '../auth/permission';
import type { ComponentType, PropsWithChildren, ReactNode } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

export type TDictionaryKey = keyof typeof dictionariesConfig;

export type TDictionaryTextKey = ParseKeys<'dictionaries'>;

export interface IDictionaryColumn<T> extends Omit<ITableColumn<T>, 'title'> {
  title: TDictionaryTextKey;
};

export interface IDictionaryRowLock<T> {
  isLocked: (row: T) => boolean;
  reason: TDictionaryTextKey;
};

export type TDictionaryView = 'table' | 'calendar';

/** Extra list filters of a tab: query param → selected ids */
export type TDictionaryFilters = Record<string, string[]>;

export interface IDictionaryFiltersProps {
  value: TDictionaryFilters;
  onChange: (value: TDictionaryFilters) => void;
};

export interface IDictionaryCalendarViewProps {
  canManage: boolean;
};

export interface IDictionaryRow {
  id: string;
};

export interface IDictionaryTableProps {
  selectedDictionaryKey: TDictionaryKey;
  page: number;
  search: string;
  filters: TDictionaryFilters;
  canManage: boolean;
  onPageChange: (page: number) => void;
  onEdit: (item: IDictionaryRow) => void;
  onDelete: (item: IDictionaryRow) => void;
  /** Click on one of the config's `rowActions` */
  onRowAction: (actionKey: string, item: IDictionaryRow) => void;
};

/** Extra row button that opens its own modal for the row, e.g. department teachers. */
export interface IDictionaryRowAction<T extends IDictionaryRow> {
  key: string;
  icon: ReactNode;
  label: TDictionaryTextKey;
  Modal: ComponentType<IDictionaryFormModalProps<T>>;
  /** Also shown to users who can only read the dictionary */
  isVisibleToReaders?: boolean;
};

/** Props of a dictionary create / edit modal; `item` is null when creating. */
export interface IDictionaryFormModalProps<T extends IDictionaryRow> {
  isOpen: boolean;
  item: T | null;
  onClose: () => void;
};

export interface IDictionaryDeleteDetailsProps<T extends IDictionaryRow> {
  item: T;
};

export interface IDictionaryModalProps<T extends FieldValues> extends PropsWithChildren {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  methods: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
  isEdit: boolean;
};

/**
 * One dictionary tab. The table is backed by the module's own CRUD endpoints
 * (e.g. /roles, /semesters), not by the lightweight /dictionaries/* lists.
 * Texts live in the `dictionaries` namespace under the tab key (`<key>.title`, `.add`, `.confirmDelete`, …).
 */
export interface IDictionaryConfig<T extends IDictionaryRow> {
  icon: ReactNode;
  queryKey: string;
  pageSize: number;
  /** The user needs any of these to see the tab */
  readPermissions: Permission[];
  /** ...and any of these to create / edit / delete */
  managePermissions: Permission[];
  columns: IDictionaryColumn<T>[];
  fetchList: (params: IFilterParams, filters: TDictionaryFilters) => Promise<IGenericListResponse<T>>;
  remove: (id: string) => Promise<unknown>;
  /** Extra query keys to refresh after changes (e.g. the matching /dictionaries/* list) */
  relatedQueryKeys?: string[];
  getItemLabel: (item: T) => string;
  FormModal: ComponentType<IDictionaryFormModalProps<T>>;
  /** Shown between Edit and Delete for users who can manage the dictionary; `isVisibleToReaders` ones — to readers too */
  rowActions?: IDictionaryRowAction<T>[];
  /** Shown in the delete confirmation under its text */
  DeleteDetails?: ComponentType<IDictionaryDeleteDetailsProps<T>>;
  /** Rows the user may not change even with the manage permissions */
  rowLock?: IDictionaryRowLock<T>;
  /** Shown in the toolbar next to the search; its values go to `fetchList` */
  Filters?: ComponentType<IDictionaryFiltersProps>;
  /** Adds a `Table | Calendar` switch kept in `?view=` */
  CalendarView?: ComponentType<IDictionaryCalendarViewProps>;
};
