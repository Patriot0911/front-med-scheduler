import type { IDictionaryFormModalProps } from '../dictionaries/tables';
import type { ISelectOption } from '../ui/selectors';
import type { IDiscipline, IDisciplineTeacher, TDisciplinesSource } from './discipline';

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

export type IDisciplineMaterialsModalProps = IDictionaryFormModalProps<IDiscipline>;
