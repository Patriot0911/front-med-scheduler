import type { IModalBaseProps } from '../shared/modal';
import type { ISemester, ISemesterLessonShort, ISemesterListItem, ISemesterPayload, ISemesterPreview, TAttachLessons } from './semesters';
import type { IDictionaryFormModalProps } from './tables';
import type { ISemesterPeriodChange } from './semester-editor';

export type TAttachMode = 'all' | 'selected' | 'none';

export interface ISemesterSaveReviewProps extends IModalBaseProps {
  preview: ISemesterPreview | null;
  isPending: boolean;
  /** `attachLessons` is left out when nothing should be linked */
  onConfirm: (attachLessons?: TAttachLessons) => void;
  /** Periods changed in the calendar editor, shown first; without them the review comes from the form */
  changes?: ISemesterPeriodChange[];
  /** `false` hides lessons to attach: saving several periods at once can't link them */
  canAttach?: boolean;
};

export type TSemesterLessonsListItem = Pick<ISemesterLessonShort, 'id' | 'name' | 'date' | 'studentGroups'>;

export interface ISemesterLessonsListProps {
  items: TSemesterLessonsListItem[];
  /** All of them, `items` may be only the first ones */
  total: number;
  selectedIds?: string[];
  onSelectedChange?: (ids: string[]) => void;
};

export interface ISemesterReviewState {
  isOpen: boolean;
  preview: ISemesterPreview | null;
  payload: ISemesterPayload | null;
};

export interface ISemesterNameCellProps {
  semester: ISemesterListItem;
};

export interface ISemesterDeleteDetailsProps {
  item: ISemesterListItem;
};

export interface ISemesterPeriod {
  dateFrom: string;
  dateTo: string;
};

export interface ISemesterFormModalProps extends IDictionaryFormModalProps<ISemesterListItem> {
  /** Prefills the dates of a new semester, e.g. from a range picked in the calendar */
  initialPeriod?: ISemesterPeriod;
};

export interface ISemesterRangeFieldProps {
  /** Their days can't be picked */
  otherSemesters: ISemester[];
  /** `YYYY-MM-DD` whose month is shown first; default — today */
  initialDay?: string;
};
