import { createElement } from 'react';
import { LuUsersRound } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import MeetingsService, { MeetingsQueryKey } from '@/lib/services/meetings.service';
import AdminMeetingsService from '@/lib/services/admin-meetings.service';
import type { ICalendarEvent } from '@/interfaces/ui/calendar';
import type { IAdminMeetingsParams, IMeeting, IMeetingsFilters, TMeetingsSource } from '@/interfaces/meetings/meeting';

type TMeetingsMutations = Pick<typeof MeetingsService, 'create' | 'edit' | 'delete' | 'getMeeting'>;

export const MEETINGS_SERVICES: Record<TMeetingsSource, TMeetingsMutations> = {
  teacher: MeetingsService,
  admin: AdminMeetingsService,
};

/** Same limits as the API */
export const MAX_MEETING_MATERIALS = 100;
export const MIN_MEETING_DURATION = 5;
export const MAX_MEETING_DURATION = 24 * 60;
export const DEFAULT_MEETING_DURATION = 60;

/** Every list a meeting is shown in, including the Overview (`nextMeeting`) */
export const MEETING_LIST_KEYS: string[] = [
  MeetingsQueryKey.My,
  MeetingsQueryKey.Created,
  MeetingsQueryKey.Meeting,
  MeetingsQueryKey.Admin,
];

export const getMeetingEnd = (meeting: Pick<IMeeting, 'date' | 'duration'>) => dayjs(meeting.date).add(meeting.duration, 'minute');

export const formatMeetingTime = (meeting: Pick<IMeeting, 'date' | 'duration'>) => {
  const start = dayjs(meeting.date);
  const end = getMeetingEnd(meeting);
  const endFormat = end.isSame(start, 'day') ? 'HH:mm' : 'D MMM, HH:mm';
  return `${start.format('ddd, D MMM YYYY, HH:mm')} – ${end.format(endFormat)}`;
};

/** `category` — the translated kind («Meeting»), shown next to the time */
export const meetingToCalendarEvent = (meeting: IMeeting, category: string): ICalendarEvent<IMeeting> => ({
  id: meeting.id,
  title: meeting.title,
  start: dayjs(meeting.date).toDate(),
  end: getMeetingEnd(meeting).toDate(),
  type: 'meeting',
  category,
  icon: createElement(LuUsersRound, { 'aria-hidden': true, }),
  host: meeting.createdByTeacherName ?? undefined,
  resource: meeting,
});

/** A new meeting: the next full hour */
export const nextHourMeetingDate = () => dayjs().add(1, 'hour').startOf('hour').toDate();

export const EMPTY_MEETINGS_FILTERS: IMeetingsFilters = { dateFrom: null, dateTo: null, departmentIds: [], };

export const countMeetingsFilters = ({ dateFrom, dateTo, departmentIds, }: IMeetingsFilters) =>
  Number(!!(dateFrom || dateTo)) + Number(departmentIds.length > 0);

const isSameDate = (a: Date | null, b: Date | null) => a?.getTime() === b?.getTime();

// selection order does not matter
export const isSameMeetingsFilters = (a: IMeetingsFilters, b: IMeetingsFilters) =>
  isSameDate(a.dateFrom, b.dateFrom)
  && isSameDate(a.dateTo, b.dateTo)
  && a.departmentIds.length === b.departmentIds.length
  && a.departmentIds.every((id) => b.departmentIds.includes(id));

/** The period covers whole local days */
export const toMeetingsFilterParams = ({ dateFrom, dateTo, departmentIds, }: IMeetingsFilters): Pick<IAdminMeetingsParams, 'dateFrom' | 'dateTo' | 'departmentIds'> => ({
  ...(dateFrom ? { dateFrom: dayjs(dateFrom).startOf('day').toISOString(), } : {}),
  ...(dateTo ? { dateTo: dayjs(dateTo).endOf('day').toISOString(), } : {}),
  ...(departmentIds.length ? { departmentIds, } : {}),
});
