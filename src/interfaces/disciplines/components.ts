import type { IDictionaryFormModalProps } from '../dictionaries/tables';
import type { ISelectOption } from '../ui/selectors';
import type { IModalBaseProps } from '../shared/modal';
import type { IDiscipline, IDisciplineTeacher, TDisciplinesSource } from './discipline';
import type { IMaterial, TMaterialsSource } from './material';

export interface IDisciplineFormModalProps extends IDictionaryFormModalProps<IDiscipline> {
  source: TDisciplinesSource;
};

export interface IDisciplineTeachersFieldProps {
  /** The discipline's current teachers: they stay in the options even if the dictionary has not caught up */
  currentTeachers: IDisciplineTeacher[];
  isEnabled: boolean;
};

export interface IDisciplineTeacherOption extends ISelectOption {
  departmentName: string | null;
};

export interface IDisciplineItemProps {
  item: IDiscipline;
};

export interface IDisciplinesToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  onCreate: () => void;
};

export interface IDisciplineMaterialsProps {
  source: TMaterialsSource;
  disciplineId: string;
  /** Add materials; editing and deleting a material follow its own `canEdit` */
  canAdd: boolean;
};

export interface IDisciplineMaterialsModalProps extends IDictionaryFormModalProps<IDiscipline> {
  source: TMaterialsSource;
  canAdd: boolean;
};

export interface IMaterialFormModalProps extends IModalBaseProps {
  source: TMaterialsSource;
  disciplineId: string;
  /** null: a new material */
  item: IMaterial | null;
};

export interface IMaterialItemProps {
  item: IMaterial;
  onEdit: (item: IMaterial) => void;
  onDelete: (item: IMaterial) => void;
};

export interface IMaterialLinkProps {
  title: string;
  url: string;
};
