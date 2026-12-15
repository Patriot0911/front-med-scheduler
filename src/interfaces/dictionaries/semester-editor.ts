import type { KeyboardEvent, PointerEvent } from 'react';
import type { ISemester, ISemesterListItem, ISemesterPeriodItem, ISemesterPreview } from './semesters';
import type { ISemesterPeriod } from './semester-modals';
import type { ICalendarSemester, TSemesterDayPropsGetter } from './semesters-calendar';

export type TSemesterEdge = 'start' | 'end';

export interface ISemesterBoundary {
  semester: ISemester;
  edge: TSemesterEdge;
  /** Starts the day after `semester` ends (or ends the day before it starts), so it moves along */
  neighbour: ISemester | null;
  /** The dragged day before the drag: `dateFrom` for `start`, `dateTo` for `end` */
  original: string;
  min: string;
  max: string;
};

export interface ISemesterPeriodDelta {
  /** Days added (positive) or removed (negative) */
  days: number;
  weeks: number;
};

export type TSemesterSelectionInput = 'drag' | 'click' | 'keyboard';

export type TSemesterEditorState =
  | { kind: 'idle' }
  | { kind: 'selecting'; anchor: string; target: string; input: TSemesterSelectionInput }
  | { kind: 'resizing'; boundary: ISemesterBoundary; day: string; input: 'pointer' | 'keyboard' }
  | { kind: 'reviewing'; boundary: ISemesterBoundary; day: string; preview: ISemesterPreview | null };

export interface ISemesterPeriodChange {
  id: string;
  name: string;
  from: ISemesterPeriod;
  to: ISemesterPeriod;
  /** E.g. «+5 днів · 18 тижнів» */
  summary: string;
};

/** A pointer held down on a day or a boundary handle, before and during a drag */
export interface ISemesterEditorPress {
  pointerId: number;
  pointerType: string;
  x: number;
  y: number;
  day: string;
  semesterId: string | null;
  isDragging: boolean;
  isResize: boolean;
  timer: number | null;
};

export interface ISemesterBoundaryHandleProps {
  semesterId: string;
  edge: TSemesterEdge;
  label: string;
  /** Shown next to the handle while it's dragged */
  hint: string | null;
  isActive: boolean;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

export type TSemesterDayHandlesGetter = (day: string, semester: ICalendarSemester | null) => ISemesterBoundaryHandleProps[];

export interface ISemesterEditorForm {
  isOpen: boolean;
  item: ISemesterListItem | null;
  initialPeriod?: ISemesterPeriod;
};

export interface IUseSemesterEditorOptions {
  /** Sorted by `dateFrom`, with the saved periods */
  semesters: ICalendarSemester[];
  enabled: boolean;
  /** The days shown in full, keyboard focus stays within them */
  period: ISemesterPeriod;
  today: string;
};

export interface ISemesterEditor {
  setContainer: (node: HTMLDivElement | null) => void;
  /** `semesters` with the periods being dragged */
  semesters: ICalendarSemester[];
  getDayProps?: TSemesterDayPropsGetter;
  getDayHandles?: TSemesterDayHandlesGetter;
  /** What is being selected or dragged right now, for the status line */
  status: string | null;
  form: ISemesterEditorForm;
  openCreateForm: () => void;
  closeForm: () => void;
  review: ISemesterBoundaryReviewProps;
};

export interface ISemesterBoundaryReviewProps {
  isOpen: boolean;
  /** Changes with every preview, so the review starts fresh */
  reviewKey: number;
  changes: ISemesterPeriodChange[];
  /** Saved together through `PUT /semesters/periods` when there are two */
  items: ISemesterPeriodItem[];
  preview: ISemesterPreview | null;
  onCancel: () => void;
  onSaved: () => void;
};

export type TSemesterReviewSnapshot = Pick<ISemesterBoundaryReviewProps, 'reviewKey' | 'changes' | 'items' | 'preview'>;
