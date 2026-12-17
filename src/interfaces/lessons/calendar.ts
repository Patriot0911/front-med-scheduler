import type { ICalendarEvent, ICalendarProps } from '../ui/calendar';
import type { ILessonsFilters, TLessonsView } from './filters';
import type { ILesson } from './lesson';
import type { IMeeting } from '../meetings/meeting';

export interface ILessonsCalendarProps extends Pick<
  ICalendarProps<ILesson>,
  'height' | 'date' | 'view' | 'onDateChange' | 'onViewChange' | 'onSlotSelect'
> {
  events: ICalendarEvent<ILesson>[];
  /** Shown next to the lessons in their own color; open their details on click */
  meetings?: IMeeting[];
  isFetching?: boolean;
  /** Edit from the lesson details, for lessons whose canEdit allows it */
  onEdit?: (lesson: ILesson) => void;
  /** The admin panel: the lesson's materials belong to the teachers' domain */
  hideMaterials?: boolean;
};

export interface IQuerySyncedCalendarProps extends Pick<ICalendarProps, 'height' | 'onSlotSelect'> {
  view: TLessonsView;
  filters?: ILessonsFilters;
  search?: string;
  onEdit?: (lesson: ILesson) => void;
};
