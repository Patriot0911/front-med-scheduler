import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from '@/lib/dayjs';
import {
  clampDay,
  findSemesterByDay,
  formatSemesterDay,
  getDaysBetween,
  getPeriodDelta,
  getSelectionRange,
  getSemesterBoundary,
  moveSemesterBoundary,
  shiftDay,
} from '@/lib/semesters';
import type { ISemesterPeriod } from '@/interfaces/dictionaries/semester-modals';
import type { ISemesterPeriodItem } from '@/interfaces/dictionaries/semesters';
import type { ICalendarSemester, TSemesterDayAttributes } from '@/interfaces/dictionaries/semesters-calendar';
import type {
  ISemesterBoundary,
  ISemesterBoundaryHandleProps,
  ISemesterEditor,
  ISemesterEditorForm,
  ISemesterEditorPress,
  ISemesterPeriodChange,
  IUseSemesterEditorOptions,
  TSemesterEdge,
  TSemesterEditorState,
  TSemesterReviewSnapshot,
} from '@/interfaces/dictionaries/semester-editor';
import usePreviewSemesterPeriodsMutation from '@/hooks/mutations/semesters/usePreviewSemesterPeriodsMutation';

const DRAG_THRESHOLD_PX = 6;
const LONG_PRESS_MS = 400;
const EDGES: TSemesterEdge[] = ['start', 'end'];
const IDLE: TSemesterEditorState = { kind: 'idle', };
const CLOSED_FORM: ISemesterEditorForm = { isOpen: false, item: null, };
const EMPTY_REVIEW: TSemesterReviewSnapshot = { reviewKey: 0, changes: [], items: [], preview: null, };

const getKeyStep = (event: KeyboardEvent<HTMLElement>): number => {
  switch (event.key) {
    case 'ArrowLeft': return event.shiftKey ? -7 : -1;
    case 'ArrowRight': return event.shiftKey ? 7 : 1;
    case 'ArrowUp': return -7;
    case 'ArrowDown': return 7;
    default: return 0;
  }
};

const isActivationKey = (event: KeyboardEvent<HTMLElement>) => event.key === 'Enter' || event.key === ' ';

const handleSelector = (semesterId: string, edge: TSemesterEdge) => `[data-handle="${semesterId}:${edge}"]`;

const toPeriod = ({ dateFrom, dateTo, }: ISemesterPeriod): ISemesterPeriod => ({ dateFrom, dateTo, });

/**
 * The visual semester editor of the calendar. Free days are selected by dragging (mouse, pen; on touch — after a
 * long press, so a swipe still scrolls), by two clicks / taps, or from the keyboard (Enter, arrows, Enter); the range
 * opens the semester form. A click on a semester opens it for editing. Boundary handles drag a start or end day —
 * together with the neighbour that shares it — and the drop goes through `POST /semesters/preview` to the review.
 */
const useSemesterEditor = ({ semesters, enabled, period, today, }: IUseSemesterEditorOptions): ISemesterEditor => {
  const { t, } = useTranslation('dictionaries');
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [state, setState] = useState<TSemesterEditorState>(IDLE);
  const [form, setForm] = useState<ISemesterEditorForm>(CLOSED_FORM);
  const [review, setReview] = useState<TSemesterReviewSnapshot>(EMPTY_REVIEW);
  const [focusedDay, setFocusedDay] = useState<string | null>(null);
  const pressRef = useRef<ISemesterEditorPress | null>(null);
  const focusRequestRef = useRef<string | null>(null);
  const previewMutation = usePreviewSemesterPeriodsMutation();

  const movedItems = useMemo(
    (): ISemesterPeriodItem[] => (state.kind === 'resizing' || state.kind === 'reviewing'
      ? moveSemesterBoundary(state.boundary, state.day)
      : []),
    [state],
  );
  const shownSemesters = useMemo(() => (movedItems.length === 0 ? semesters : semesters.map((semester) => {
    const moved = movedItems.find(({ id, }) => id === semester.id);
    return moved ? { ...semester, dateFrom: moved.dateFrom, dateTo: moved.dateTo, } : semester;
  })), [semesters, movedItems]);
  const selection = state.kind === 'selecting' ? getSelectionRange(state.anchor, state.target, semesters) : null;

  const describeDelta = (from: ISemesterPeriod, to: ISemesterPeriod) => {
    const { days, weeks, } = getPeriodDelta(from, to);
    let delta = t('semesters.editor.daysSame');
    if (days > 0) delta = t('semesters.editor.daysMore', { count: days, });
    if (days < 0) delta = t('semesters.editor.daysLess', { count: -days, });
    return t('semesters.editor.change', { delta, weeks: t('semesters.calendar.weeks', { count: weeks, }), });
  };

  const getChanges = (boundary: ISemesterBoundary, items: ISemesterPeriodItem[]): ISemesterPeriodChange[] => items
    .map((item) => {
      const original = item.id === boundary.semester.id ? boundary.semester : boundary.neighbour;
      if (!original) return null;
      return {
        id: item.id,
        name: original.name,
        from: toPeriod(original),
        to: toPeriod(item),
        summary: describeDelta(original, item),
      };
    })
    .filter((change): change is ISemesterPeriodChange => !!change);

  const clearPress = () => {
    if (pressRef.current?.timer) window.clearTimeout(pressRef.current.timer);
    pressRef.current = null;
  };

  const reset = () => {
    clearPress();
    setState(IDLE);
  };

  const finishSelection = (anchor: string, target: string) => {
    setState(IDLE);
    setForm({ isOpen: true, item: null, initialPeriod: getSelectionRange(anchor, target, semesters), });
  };

  const openEditForm = (semesterId: string) => {
    const semester = semesters.find(({ id, }) => id === semesterId);
    if (!semester) return;
    const { id, name, dateFrom, dateTo, lessonsCount, } = semester;
    setForm({ isOpen: true, item: { id, name, dateFrom, dateTo, lessonsCount: lessonsCount ?? 0, }, });
  };

  const commitBoundary = (boundary: ISemesterBoundary, day: string) => {
    if (clampDay(day, boundary.min, boundary.max) === boundary.original) {
      reset();
      return;
    }
    const items = moveSemesterBoundary(boundary, day);
    const changes = getChanges(boundary, items);
    setState({ kind: 'reviewing', boundary, day, preview: null, });
    previewMutation.mutate(items, {
      onSuccess: (preview) => {
        setReview((prev) => ({ reviewKey: prev.reviewKey + 1, changes, items, preview, }));
        setState((prev) => (prev.kind === 'reviewing' ? { ...prev, preview, } : prev));
      },
      onError: () => setState(IDLE),
    });
  };

  const tap = (day: string, semesterId: string | null) => {
    if (state.kind === 'selecting') {
      finishSelection(state.anchor, day);
    } else if (semesterId) {
      openEditForm(semesterId);
    } else {
      setState({ kind: 'selecting', anchor: day, target: day, input: 'click', });
    }
  };

  const dayAt = (x: number, y: number): string | null => {
    const cell = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-day]');
    return cell && container?.contains(cell) ? cell.dataset.day ?? null : null;
  };

  const onWindowPointerMove = useEffectEvent((event: globalThis.PointerEvent) => {
    const press = pressRef.current;
    if (!press || event.pointerId !== press.pointerId) return;
    if (!press.isDragging) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < DRAG_THRESHOLD_PX) return;
      if (press.pointerType === 'touch' || press.semesterId) {
        clearPress();
        return;
      }
      press.isDragging = true;
      setState({ kind: 'selecting', anchor: press.day, target: dayAt(event.clientX, event.clientY) ?? press.day, input: 'drag', });
      return;
    }
    const day = dayAt(event.clientX, event.clientY);
    if (!day) return;
    setState((prev) => {
      if (prev.kind === 'resizing') {
        const next = clampDay(day, prev.boundary.min, prev.boundary.max);
        return next === prev.day ? prev : { ...prev, day: next, };
      }
      if (prev.kind === 'selecting') {
        return prev.target === day ? prev : { ...prev, target: day, };
      }
      return prev;
    });
  });

  const onWindowPointerUp = useEffectEvent((event: globalThis.PointerEvent) => {
    const press = pressRef.current;
    if (!press || event.pointerId !== press.pointerId) return;
    clearPress();
    if (press.isResize) {
      if (state.kind === 'resizing') commitBoundary(state.boundary, state.day);
      return;
    }
    if (!press.isDragging) {
      tap(press.day, press.semesterId);
      return;
    }
    if (state.kind !== 'selecting') return;
    // released where it started: the next click or tap picks the other end
    if (state.target === state.anchor) {
      setState({ ...state, input: 'click', });
    } else {
      finishSelection(state.anchor, state.target);
    }
  });

  const onWindowPointerCancel = useEffectEvent((event: globalThis.PointerEvent) => {
    const press = pressRef.current;
    if (!press || event.pointerId !== press.pointerId) return;
    clearPress();
    if (press.isDragging) setState(IDLE);
  });

  const onWindowPointerDown = useEffectEvent((event: globalThis.PointerEvent) => {
    if (state.kind !== 'selecting' && state.kind !== 'resizing') return;
    if (event.target instanceof Node && container?.contains(event.target)) return;
    reset();
  });

  const onWindowKeyDown = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.key !== 'Escape' || (state.kind !== 'selecting' && state.kind !== 'resizing')) return;
    if (state.kind === 'resizing' && state.input === 'keyboard') {
      focusRequestRef.current = handleSelector(state.boundary.semester.id, state.boundary.edge);
    }
    reset();
  });

  const onTouchMove = useEffectEvent((event: TouchEvent) => {
    if (pressRef.current?.isDragging) event.preventDefault();
  });

  useEffect(() => {
    if (!enabled) return;
    const move = (event: globalThis.PointerEvent) => onWindowPointerMove(event);
    const up = (event: globalThis.PointerEvent) => onWindowPointerUp(event);
    const cancel = (event: globalThis.PointerEvent) => onWindowPointerCancel(event);
    const down = (event: globalThis.PointerEvent) => onWindowPointerDown(event);
    const key = (event: globalThis.KeyboardEvent) => onWindowKeyDown(event);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('keydown', key);
    };
  }, [enabled]);

  // a drag that started with a long press must not scroll the page; it has to be non-passive from the start
  useEffect(() => {
    if (!enabled || !container) return;
    const move = (event: TouchEvent) => onTouchMove(event);
    container.addEventListener('touchmove', move, { passive: false, });
    return () => container.removeEventListener('touchmove', move);
  }, [enabled, container]);

  useEffect(() => () => {
    if (pressRef.current?.timer) window.clearTimeout(pressRef.current.timer);
  }, []);

  useEffect(() => {
    const selector = focusRequestRef.current;
    if (!selector || !container) return;
    focusRequestRef.current = null;
    container.querySelector<HTMLElement>(selector)?.focus();
  });

  const onDayPointerDown = (event: PointerEvent<HTMLElement>, day: string, semester: ICalendarSemester | null) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if (state.kind === 'reviewing') return;
    if (state.kind === 'resizing') setState(IDLE);
    clearPress();
    const press: ISemesterEditorPress = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      x: event.clientX,
      y: event.clientY,
      day,
      semesterId: semester?.id ?? null,
      isDragging: false,
      isResize: false,
      timer: null,
    };
    if (event.pointerType === 'touch' && !semester) {
      press.timer = window.setTimeout(() => {
        if (pressRef.current !== press) return;
        press.timer = null;
        press.isDragging = true;
        setState({ kind: 'selecting', anchor: day, target: day, input: 'drag', });
      }, LONG_PRESS_MS);
    }
    pressRef.current = press;
  };

  const onDayKeyDown = (event: KeyboardEvent<HTMLElement>, day: string, semester: ICalendarSemester | null) => {
    const step = getKeyStep(event);
    if (step) {
      event.preventDefault();
      const next = clampDay(shiftDay(day, step), period.dateFrom, period.dateTo);
      setFocusedDay(next);
      focusRequestRef.current = `[data-day="${next}"]`;
      if (state.kind === 'selecting' && state.input !== 'drag') setState({ ...state, target: next, });
      return;
    }
    if (!isActivationKey(event) || state.kind === 'reviewing') return;
    event.preventDefault();
    if (state.kind === 'selecting') {
      finishSelection(state.anchor, day);
    } else if (semester) {
      openEditForm(semester.id);
    } else {
      setState({ kind: 'selecting', anchor: day, target: day, input: 'keyboard', });
    }
  };

  const onHandlePointerDown = (event: PointerEvent<HTMLElement>, semesterId: string, edge: TSemesterEdge) => {
    event.stopPropagation();
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || state.kind === 'reviewing') return;
    const boundary = getSemesterBoundary(semesters, semesterId, edge);
    if (!boundary) return;
    clearPress();
    pressRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      x: event.clientX,
      y: event.clientY,
      day: boundary.original,
      semesterId,
      isDragging: true,
      isResize: true,
      timer: null,
    };
    setState({ kind: 'resizing', boundary, day: boundary.original, input: 'pointer', });
  };

  const onHandleKeyDown = (event: KeyboardEvent<HTMLElement>, semesterId: string, edge: TSemesterEdge) => {
    const step = getKeyStep(event);
    if (!step && !isActivationKey(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (state.kind === 'reviewing') return;
    const current = state.kind === 'resizing' && state.boundary.semester.id === semesterId && state.boundary.edge === edge
      ? state
      : null;
    if (!step) {
      if (current) commitBoundary(current.boundary, current.day);
      return;
    }
    const boundary = current?.boundary ?? getSemesterBoundary(semesters, semesterId, edge);
    if (!boundary) return;
    const day = clampDay(shiftDay(current?.day ?? boundary.original, step), boundary.min, boundary.max);
    focusRequestRef.current = handleSelector(semesterId, edge);
    setState({ kind: 'resizing', boundary, day, input: 'keyboard', });
  };

  const isDayInPeriod = (day: string | null): day is string =>
    !!day && period.dateFrom <= day && day <= period.dateTo;
  const tabDay = [focusedDay, today].find(isDayInPeriod) ?? period.dateFrom;

  const getDayProps = (day: string, semester: ICalendarSemester | null): TSemesterDayAttributes => ({
    role: 'button',
    tabIndex: day === tabDay ? 0 : -1,
    'data-editable': '',
    'data-selected': selection && selection.dateFrom <= day && day <= selection.dateTo ? '' : undefined,
    'data-changed': findSemesterByDay(semesters, day)?.id !== semester?.id ? '' : undefined,
    onPointerDown: (event) => onDayPointerDown(event, day, semester),
    onPointerEnter: (event) => {
      if (state.kind === 'selecting' && state.input === 'click' && event.pointerType === 'mouse' && state.target !== day) {
        setState({ ...state, target: day, });
      }
    },
    onKeyDown: (event) => onDayKeyDown(event, day, semester),
    onFocus: () => setFocusedDay(day),
    onContextMenu: (event) => {
      if (pressRef.current?.pointerType === 'touch') event.preventDefault();
    },
  });

  const activeBoundary = state.kind === 'resizing' || state.kind === 'reviewing' ? state.boundary : null;
  const changes = activeBoundary ? getChanges(activeBoundary, movedItems) : [];

  const getDayHandles = (day: string, semester: ICalendarSemester | null): ISemesterBoundaryHandleProps[] => {
    if (!semester) return [];
    return EDGES
      .filter((edge) => day === (edge === 'start' ? semester.dateFrom : semester.dateTo))
      .map((edge) => {
        const isActive = activeBoundary?.semester.id === semester.id && activeBoundary.edge === edge;
        const date = dayjs(day).format('D MMMM YYYY');
        return {
          semesterId: semester.id,
          edge,
          isActive,
          label: edge === 'start'
            ? t('semesters.editor.startHandle', { name: semester.name, date, })
            : t('semesters.editor.endHandle', { name: semester.name, date, }),
          hint: isActive ? changes.find(({ id, }) => id === semester.id)?.summary ?? null : null,
          onPointerDown: (event) => onHandlePointerDown(event, semester.id, edge),
          onKeyDown: (event) => onHandleKeyDown(event, semester.id, edge),
        };
      });
  };

  const getStatus = (): string | null => {
    if (state.kind === 'selecting' && selection) {
      const range = t('semesters.calendar.period', {
        dateFrom: formatSemesterDay(selection.dateFrom),
        dateTo: formatSemesterDay(selection.dateTo),
      });
      const summary = t('semesters.editor.selecting', {
        period: range,
        count: getDaysBetween(selection.dateFrom, selection.dateTo) + 1,
      });
      const hints = { drag: 'semesters.editor.selectingDrag', click: 'semesters.editor.selectingClick', keyboard: 'semesters.editor.selectingKeyboard', } as const;
      return `${summary} ${t(hints[state.input])}`;
    }
    if (state.kind === 'resizing' || state.kind === 'reviewing') {
      const summary = changes.map(({ name, summary: change, }) => t('semesters.editor.changeNamed', { name, change, })).join('; ');
      if (state.kind === 'reviewing') return `${summary}. ${t('semesters.editor.checking')}`;
      return `${summary}. ${t(state.input === 'keyboard' ? 'semesters.editor.resizingKeyboard' : 'semesters.editor.resizingPointer')}`;
    }
    return null;
  };

  return {
    setContainer,
    semesters: shownSemesters,
    getDayProps: enabled ? getDayProps : undefined,
    getDayHandles: enabled ? getDayHandles : undefined,
    status: enabled ? getStatus() : null,
    form,
    openCreateForm: () => setForm({ isOpen: true, item: null, }),
    closeForm: () => setForm((prev) => ({ ...prev, isOpen: false, })),
    review: {
      ...review,
      isOpen: state.kind === 'reviewing' && !!state.preview,
      onCancel: reset,
      onSaved: reset,
    },
  };
};

export default useSemesterEditor;
