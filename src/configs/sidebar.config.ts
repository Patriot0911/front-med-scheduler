import type { INavAccess, INavbarGroup } from '../interfaces/layout/sidebar';
import { ACCESS, DICTIONARIES_READ_PERMISSIONS } from './access.config';
import { IoBook, IoCalendarSharp, IoDocumentText, IoLibrary, IoSchoolSharp } from 'react-icons/io5';
import { GoHomeFill } from 'react-icons/go';
import { FaChalkboardUser, FaPeopleGroup, FaUsers } from 'react-icons/fa6';
import { MdEditCalendar, MdOutlineCalendarMonth } from 'react-icons/md';

const isStudent = ({ user, }: INavAccess) => !!user?.student;
const isTeacher = ({ user, }: INavAccess) => !!user?.teacher;
const isHeadOfDepartment = ({ user, }: INavAccess) => !!user?.teacher?.headOfDepartmentId;

export const SIDEBAR_GROUPS: INavbarGroup[] = [
  {
    key: 'main',
    items: [
      {
        href: '/dashboard',
        label: 'nav.overview',
        exactPath: true,
        icon: GoHomeFill({}),
      },
    ],
  },
  {
    key: 'schedule',
    label: 'nav.groups.schedule',
    items: [
      {
        href: '/dashboard/lessons',
        label: 'nav.allLessons',
        icon: IoCalendarSharp({}),
      },
      {
        href: '/dashboard/study',
        label: 'nav.studying',
        icon: IoSchoolSharp({}),
        isVisible: isStudent,
      },
      {
        href: '/dashboard/teaching',
        label: 'nav.teaching',
        icon: FaChalkboardUser({}),
        isVisible: isTeacher,
      },
    ],
  },
  {
    key: 'teacher',
    label: 'nav.groups.teacher',
    items: [
      {
        href: '/dashboard/materials',
        label: 'nav.materials',
        icon: IoDocumentText({}),
        isVisible: isTeacher,
      },
    ],
  },
  {
    key: 'department',
    label: 'nav.groups.department',
    items: [
      {
        href: '/dashboard/department/schedule',
        label: 'nav.departmentSchedule',
        icon: MdOutlineCalendarMonth({}),
        isVisible: isHeadOfDepartment,
      },
      {
        href: '/dashboard/department/disciplines',
        label: 'nav.disciplines',
        icon: IoBook({}),
        isVisible: isHeadOfDepartment,
      },
      {
        href: '/dashboard/department/meetings',
        label: 'nav.meetings',
        icon: FaPeopleGroup({}),
        isVisible: isHeadOfDepartment,
      },
    ],
  },
  {
    key: 'administration',
    label: 'nav.groups.administration',
    items: [
      {
        href: '/dashboard/admin/lessons',
        label: 'nav.lessons',
        icon: MdEditCalendar({}),
        isVisible: ({ hasAny, }) => hasAny(ACCESS.lessons.read),
      },
      {
        href: '/dashboard/users',
        label: 'nav.users',
        icon: FaUsers({}),
        isVisible: ({ hasAny, }) => hasAny(ACCESS.users.read),
      },
      {
        href: '/dashboard/dictionaries',
        label: 'nav.dictionaries',
        icon: IoLibrary({}),
        isVisible: ({ hasAny, }) => hasAny(DICTIONARIES_READ_PERMISSIONS),
      },
      {
        href: '/dashboard/admin/meetings',
        label: 'nav.adminMeetings',
        icon: FaPeopleGroup({}),
        isVisible: ({ hasAny, }) => hasAny(ACCESS.meetings.read),
      },
      {
        href: '/dashboard/admin/materials',
        label: 'nav.adminMaterials',
        icon: IoDocumentText({}),
        isVisible: ({ hasAny, }) => hasAny(ACCESS.materials.read),
      },
    ],
  },
];
