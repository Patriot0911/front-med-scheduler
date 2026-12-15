import type { IconType } from 'react-icons';
import { FaChalkboardUser } from 'react-icons/fa6';
import { IoSchoolSharp } from 'react-icons/io5';
import { LuAlarmClock, LuBriefcase, LuCalendarCheck, LuCalendarRange, LuHourglass, LuUsers } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import { formatTimeUntil, getSemesterProgress } from '@/lib/overview';
import { formatSemesterDay, getScheduleToday } from '@/lib/semesters';
import type { TOverviewStatConfig } from '@/interfaces/overview/stats';
import type { TOverviewRole } from '@/interfaces/stats/overview';

/** Teacher first: the same order on the flip cards and the «Today» tabs */
export const OVERVIEW_ROLES: TOverviewRole[] = ['teaching', 'studying'];

export const OVERVIEW_ROLE_ICONS: Record<TOverviewRole, IconType> = {
  teaching: FaChalkboardUser,
  studying: IoSchoolSharp,
};

export const OVERVIEW_STATS: TOverviewStatConfig[] = [
  {
    key: 'semesterLessons',
    mobileOrder: 3,
    kind: 'general',
    icon: LuCalendarRange,
    color: 'primary',
    titleKey: 'stats.semesterLessons.title',
    emptyKey: 'stats.semesterLessons.empty',
    status: 'active',
    render: ({ currentSemester, semesterLessons, }, { t, }) => (
      currentSemester && semesterLessons !== null
        ? {
          value: semesterLessons,
          caption: t('stats.semesterLessons.caption', {
            name: currentSemester.name,
            from: formatSemesterDay(currentSemester.dateFrom),
            to: formatSemesterDay(currentSemester.dateTo),
          }),
        }
        : null
    ),
  },
  {
    key: 'studentGroups',
    mobileOrder: 5,
    kind: 'general',
    icon: LuUsers,
    color: 'accent',
    titleKey: 'stats.studentGroups.title',
    status: 'active',
    render: ({ studentGroups, }, { t, }) => ({ value: studentGroups, caption: t('stats.studentGroups.caption'), }),
  },
  {
    key: 'nextLesson',
    mobileOrder: 1,
    kind: 'personal',
    icon: LuAlarmClock,
    color: 'success',
    titleKey: 'stats.nextLesson.title',
    emptyKey: 'stats.nextLesson.empty',
    status: 'active',
    isValueCompact: true,
    render: ({ nextLesson, }, { t, now, }) => (
      nextLesson
        ? { value: formatTimeUntil(nextLesson.date, now, t), caption: nextLesson.name, }
        : null
    ),
    getLessonId: ({ nextLesson, }) => nextLesson?.id ?? null,
  },
  {
    key: 'weekLessons',
    mobileOrder: 2,
    kind: 'personal',
    icon: LuCalendarCheck,
    color: 'warning',
    titleKey: 'stats.weekLessons.title',
    status: 'active',
    render: ({ weekLessons, todayLessons, }, { t, }) => ({
      value: weekLessons,
      caption: t('stats.weekLessons.caption', { count: todayLessons, }),
    }),
  },
  {
    key: 'semesterProgress',
    mobileOrder: 4,
    kind: 'general',
    icon: LuHourglass,
    color: 'primary',
    titleKey: 'stats.semesterProgress.title',
    emptyKey: 'stats.semesterProgress.empty',
    status: 'active',
    isValueCompact: true,
    render: ({ currentSemester, }, { t, }) => {
      if (!currentSemester) return null;
      const { week, weeks, daysLeft, progress, } = getSemesterProgress(currentSemester, getScheduleToday());
      const date = dayjs(currentSemester.dateTo).format('D MMM');
      return {
        value: t('stats.semesterProgress.value', { week, weeks, }),
        caption: daysLeft
          ? t('stats.semesterProgress.caption', { count: daysLeft, date, })
          : t('stats.semesterProgress.lastDay', { date, }),
        progress,
      };
    },
  },
  {
    key: 'teachers',
    mobileOrder: 6,
    kind: 'general',
    icon: LuBriefcase,
    color: 'accent',
    titleKey: 'stats.teachers.title',
    status: 'active',
    render: ({ teachers, }, { t, }) => ({ value: teachers, caption: t('stats.teachers.caption'), }),
  },
];
