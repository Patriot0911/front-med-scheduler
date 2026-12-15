import type { IModalBaseProps } from '../shared/modal';
import type { ISemesterLessonShort, ISemesterListItem, ISemesterPayload, ISemesterPreview, TAttachLessons } from './semesters';

export type TAttachMode = 'all' | 'selected' | 'none';

export interface ISemesterSaveReviewProps extends IModalBaseProps {
  preview: ISemesterPreview | null;
  isPending: boolean;
  /** `attachLessons` is left out when nothing should be linked */
  onConfirm: (attachLessons?: TAttachLessons) => void;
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
