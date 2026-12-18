import type { ReactNode } from 'react';
import type { IModalBaseProps } from '../shared/modal';
import type { IMaterial, IMaterialLinkTarget, IMaterialsFilters, TMaterialsFilterKey, TMaterialsSource } from './material';

export interface IMaterialLinkProps {
  title: string;
  url: string;
};

export interface IMaterialFormModalProps extends IModalBaseProps {
  source: TMaterialsSource;
  /** null: a new material */
  item: IMaterial | null;
  /** A new material is linked to it at once */
  link?: IMaterialLinkTarget;
};

export interface IMaterialItemProps {
  item: IMaterial;
  /** Shows the chips of the material's links */
  showLinks?: boolean;
  onEdit?: (item: IMaterial) => void;
  onDelete?: (item: IMaterial) => void;
  onLink?: (item: IMaterial) => void;
  onUnlink?: (item: IMaterial, target: IMaterialLinkTarget) => void;
  /** Extra buttons after the built-in ones */
  actions?: ReactNode;
};

export interface IMaterialLinksProps {
  item: IMaterial;
  onUnlink?: (target: IMaterialLinkTarget) => void;
  disabled?: boolean;
};

export interface IMaterialLinkModalProps extends IModalBaseProps {
  source: TMaterialsSource;
  material: IMaterial | null;
  /** Only the links are shown, without adding */
  readOnly?: boolean;
};

export interface IMaterialsPickerProps {
  source: TMaterialsSource;
  /** Only materials not yet linked to it (the teachers' library) */
  notLinkedTo?: IMaterialLinkTarget;
  renderAction: (item: IMaterial) => ReactNode;
};

export interface IMaterialsPickerModalProps extends IModalBaseProps {
  target: IMaterialLinkTarget;
};

export interface IRelatedMaterialsProps {
  target: IMaterialLinkTarget;
  /** Create, link and unlink; the list itself is shown anyway */
  canEdit: boolean;
};

export interface IMaterialsSectionToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  onCreate?: () => void;
  /** Shows the filters button */
  onFiltersOpen?: () => void;
  activeFiltersCount?: number;
  children?: ReactNode;
};

export interface IMaterialsFiltersModalProps extends IModalBaseProps {
  filterKeys: readonly TMaterialsFilterKey[];
  filters: IMaterialsFilters;
  onApply: (filters: IMaterialsFilters) => void;
};

export type IMaterialsFiltersFormProps = Omit<IMaterialsFiltersModalProps, 'isOpen'>;

export interface IMaterialsCompactListItem {
  id: string;
  title: string;
  url?: string;
};

export interface IMaterialsCompactListProps {
  items: IMaterialsCompactListItem[];
};

export interface ILinkedMaterialsSectionProps {
  target: IMaterialLinkTarget;
  /** Shown in the editing panel: what the materials are linked to */
  subject: string;
  canEdit: boolean;
};

export interface IRelatedMaterialsModalProps extends IModalBaseProps {
  target: IMaterialLinkTarget;
  subject: string;
};
