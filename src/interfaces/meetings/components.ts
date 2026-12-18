import type { ReactNode } from 'react';
import type { IModalBaseProps } from '../shared/modal';
import type { IMeeting, IMeetingsFilters, TMeetingsSource } from './meeting';

export interface IMeetingJoinLinkProps {
  url: string;
  className?: string;
};

export interface IMeetingDetailsProps {
  source: TMeetingsSource;
  meeting: IMeeting;
};

export interface IMeetingDetailsModalProps extends IModalBaseProps {
  source: TMeetingsSource;
  meeting: IMeeting | null;
  /** Shown when the meeting's canEdit allows it */
  onEdit?: (meeting: IMeeting) => void;
  onDelete?: (meeting: IMeeting) => void;
};

export interface IMeetingFormModalProps extends IModalBaseProps {
  source: TMeetingsSource;
  /** null: a new meeting */
  meeting: IMeeting | null;
  /** Start of a new meeting, e.g. a clicked calendar slot */
  draftDate?: Date | null;
};

export type IMeetingFormProps = Omit<IMeetingFormModalProps, 'isOpen'>;

export type TMeetingModal = 'details' | 'form' | 'delete';

/** Which meeting modal is open; the meeting is kept after closing so the modal keeps its content during the exit animation */
export interface IMeetingModalsState {
  modal: TMeetingModal | null;
  /** null with the form: a new meeting */
  meeting: IMeeting | null;
};

export interface IMeetingModalsProps {
  source: TMeetingsSource;
  state: IMeetingModalsState;
  onChange: (state: IMeetingModalsState) => void;
};

export interface IMeetingMaterialsFieldProps {
  source: TMeetingsSource;
  /** The meeting being edited: its materials are selected from the start */
  meeting: IMeeting | null;
};

export interface IMeetingsTableProps {
  data: IMeeting[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  emptyText: ReactNode;
  /** The author column, for the admin panel */
  showAuthor?: boolean;
  onOpen: (meeting: IMeeting) => void;
  onEdit: (meeting: IMeeting) => void;
  onDelete: (meeting: IMeeting) => void;
};

export interface IMeetingsToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  /** Without it there is no create button */
  onCreate?: () => void;
  onFiltersOpen?: () => void;
  activeFiltersCount?: number;
  children?: ReactNode;
};

export interface IMeetingsFiltersModalProps extends IModalBaseProps {
  filters: IMeetingsFilters;
  onApply: (filters: IMeetingsFilters) => void;
};

export type IMeetingsFiltersFormProps = Omit<IMeetingsFiltersModalProps, 'isOpen'>;
