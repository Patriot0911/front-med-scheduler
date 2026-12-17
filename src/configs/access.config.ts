import { Permission } from '@/interfaces/auth/permission';

export interface IAccess {
  read: Permission[];
  manage: Permission[];
}

const access = (read: Permission[], manage: Permission[]): IAccess => ({
  read: [...read, ...manage, Permission.ADMIN],
  manage: [...manage, Permission.ADMIN],
});

export const ACCESS = {
  users: access([Permission.READ_USERS], [Permission.MANAGE_USERS]),
  rolesDictionary: access([Permission.READ_ROLES], [Permission.MANAGE_ROLES]),
  // GET /roles requires manage_roles, read_roles only opens the roles dictionary
  roles: access([], [Permission.MANAGE_ROLES]),
  groups: access([Permission.READ_GROUPS], [Permission.MANAGE_GROUPS]),
  departments: access([Permission.READ_DEPARTMENTS], [Permission.MANAGE_DEPARTMENTS]),
  lessons: access([Permission.READ_LESSONS], [Permission.MANAGE_LESSONS]),
  semesters: access([], []),
  lessonTypes: access([Permission.READ_LESSON_TYPES], [Permission.MANAGE_LESSON_TYPES]),
  disciplines: access([Permission.READ_DISCIPLINES], [Permission.MANAGE_DISCIPLINES]),
  meetings: access([Permission.READ_MEETINGS], [Permission.MANAGE_MEETINGS]),
  materials: access([Permission.READ_MATERIALS], [Permission.MANAGE_MATERIALS]),
} satisfies Record<string, IAccess>;

export const DICTIONARIES_READ_PERMISSIONS = [...new Set([
  ...ACCESS.departments.read,
  ...ACCESS.groups.read,
  ...ACCESS.semesters.read,
  ...ACCESS.lessonTypes.read,
  ...ACCESS.disciplines.read,
  ...ACCESS.roles.read,
])];
