import { formatSemesterDay, getSemesterWeeks } from '@/lib/semesters';
import { LuBookOpen, LuBuilding2, LuCalendarRange, LuGraduationCap, LuLibrary, LuLink, LuShieldCheck, LuTags, LuUsers } from 'react-icons/lu';
import type { IDictionaryConfig, IDictionaryRow } from '@/interfaces/dictionaries/tables';
import type { IRole } from '@/interfaces/dictionaries/roles';
import type { IStudentGroup } from '@/interfaces/dictionaries/student-groups';
import type { IGroupTag } from '@/interfaces/dictionaries/group-tags';
import type { ISemesterListItem } from '@/interfaces/dictionaries/semesters';
import type { IDepartment } from '@/interfaces/dictionaries/departments';
import type { ILessonTypeListItem } from '@/interfaces/dictionaries/lesson-types';
import type { IDiscipline } from '@/interfaces/disciplines/discipline';
import { ACCESS } from './access.config';
import RolesService, { RolesQueryKey } from '@/lib/services/roles.service';
import StudentGroupsService, { StudentGroupsQueryKey } from '@/lib/services/student-groups.service';
import { StatsQueryKey } from '@/lib/services/stats.service';
import GroupTagsService, { GroupTagsQueryKey } from '@/lib/services/group-tags.service';
import SemestersService, { SemestersQueryKey } from '@/lib/services/semesters.service';
import DepartmentsService, { DepartmentsQueryKey } from '@/lib/services/departments.service';
import { DictionaryQueryKey } from '@/lib/services/dictionaries.service';
import LessonTypesService, { LessonTypesQueryKey } from '@/lib/services/lesson-types.service';
import { LESSON_TYPES_INVALIDATE_KEYS } from '@/hooks/mutations/lesson-types/lesson-types-invalidate-keys';
import AdminDisciplinesService from '@/lib/services/admin-disciplines.service';
import { DisciplinesQueryKey } from '@/lib/services/disciplines.service';
import { DISCIPLINE_LESSONS_INVALIDATE_KEYS } from '@/hooks/mutations/disciplines/disciplines-invalidate-keys';
import { getPermissionLabel } from './permissions.config';
import ChipsCell from '@/components/dictionaries/cells/ChipsCell';
import GroupTagsCell from '@/components/dictionaries/cells/GroupTagsCell';
import TeacherNameCell from '@/components/dictionaries/cells/TeacherNameCell';
import RoleFormModal from '@/components/dictionaries/forms/RoleFormModal';
import StudentGroupFormModal from '@/components/dictionaries/forms/StudentGroupFormModal';
import GroupTagFormModal from '@/components/dictionaries/forms/GroupTagFormModal';
import SemesterFormModal from '@/components/dictionaries/forms/SemesterFormModal';
import SemesterDeleteDetails from '@/components/dictionaries/semesters/SemesterDeleteDetails';
import SemesterNameCell from '@/components/dictionaries/cells/SemesterNameCell';
import SemestersCalendar from '@/components/dictionaries/semesters/SemestersCalendar';
import { SEMESTERS_INVALIDATE_KEYS } from '@/hooks/mutations/semesters/semesters-invalidate-keys';
import DepartmentFormModal from '@/components/dictionaries/forms/DepartmentFormModal';
import DepartmentTeachersModal from '@/components/dictionaries/forms/DepartmentTeachersModal';
import LessonTypeFormModal from '@/components/dictionaries/forms/LessonTypeFormModal';
import LessonTypeDeleteDetails from '@/components/dictionaries/LessonTypeDeleteDetails';
import AdminDisciplineFormModal from '@/components/dictionaries/forms/AdminDisciplineFormModal';
import AdminDisciplineMaterialsModal from '@/components/dictionaries/forms/AdminDisciplineMaterialsModal';
import DisciplineDeleteWarning from '@/components/disciplines/DisciplineDeleteWarning';
import DisciplineTeachersCell from '@/components/disciplines/DisciplineTeachersCell';
import DisciplinesFilters from '@/components/dictionaries/filters/DisciplinesFilters';

const PAGE_SIZE = 10;

/** Erases the row type so configs of different dictionaries fit into one map. */
const defineDictionary = <T extends IDictionaryRow>(config: IDictionaryConfig<T>) =>
  config as unknown as IDictionaryConfig<IDictionaryRow>;

const departmentsDictionaryConfig = defineDictionary<IDepartment>({
  icon: <LuBuilding2 />,
  queryKey: DepartmentsQueryKey.DepartmentsList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.departments.read,
  managePermissions: ACCESS.departments.manage,
  fetchList: DepartmentsService.getDepartments,
  remove: DepartmentsService.deleteDepartment,
  getItemLabel: (department) => department.name,
  relatedQueryKeys: [DictionaryQueryKey.Departments, DictionaryQueryKey.Teachers],
  FormModal: DepartmentFormModal,
  rowActions: [
    {
      key: 'teachers',
      icon: <LuGraduationCap />,
      label: 'departments.teachersAction',
      Modal: DepartmentTeachersModal,
    },
  ],
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      dataBind: 'name',
    },
    {
      key: 'head',
      title: 'departments.columns.head',
      width: '30%',
      render: (department) => <TeacherNameCell teacherId={department.headTeacherId} />,
    },
  ],
});

const studentGroupsDictionaryConfig = defineDictionary<IStudentGroup>({
  icon: <LuUsers />,
  queryKey: StudentGroupsQueryKey.StudentGroupsList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.groups.read,
  managePermissions: ACCESS.groups.manage,
  fetchList: StudentGroupsService.getStudentGroups,
  remove: StudentGroupsService.deleteStudentGroup,
  getItemLabel: (group) => group.name,
  FormModal: StudentGroupFormModal,
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      dataBind: 'name',
      width: '25%',
    },
    {
      key: 'studyYear',
      title: 'studentGroups.columns.studyYear',
      dataBind: 'studyYear',
      width: '25%',
    },
    {
      key: 'tags',
      title: 'studentGroups.columns.tags',
      render: (group) => <GroupTagsCell tagIds={group.groupTags} />,
    },
  ],
});

const groupTagsDictionaryConfig = defineDictionary<IGroupTag>({
  icon: <LuTags />,
  queryKey: GroupTagsQueryKey.GroupTagsList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.groups.read,
  managePermissions: ACCESS.groups.manage,
  fetchList: GroupTagsService.getGroupTags,
  remove: GroupTagsService.deleteGroupTag,
  relatedQueryKeys: [DictionaryQueryKey.GroupTags, StudentGroupsQueryKey.StudentGroupsList, StatsQueryKey.Overview],
  getItemLabel: (tag) => tag.name,
  FormModal: GroupTagFormModal,
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      dataBind: 'name',
    },
  ],
});

const lessonTypesDictionaryConfig = defineDictionary<ILessonTypeListItem>({
  icon: <LuBookOpen />,
  queryKey: LessonTypesQueryKey.LessonTypesList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.lessonTypes.read,
  managePermissions: ACCESS.lessonTypes.manage,
  fetchList: LessonTypesService.getLessonTypes,
  remove: LessonTypesService.deleteLessonType,
  relatedQueryKeys: LESSON_TYPES_INVALIDATE_KEYS,
  getItemLabel: (lessonType) => lessonType.name,
  FormModal: LessonTypeFormModal,
  DeleteDetails: LessonTypeDeleteDetails,
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      dataBind: 'name',
    },
    {
      key: 'lessonsCount',
      title: 'lessonTypes.columns.lessonsCount',
      dataBind: 'lessonsCount',
      width: '12%',
      align: 'center',
    },
  ],
});

const disciplinesDictionaryConfig = defineDictionary<IDiscipline>({
  icon: <LuLibrary />,
  queryKey: DisciplinesQueryKey.AdminList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.disciplines.read,
  managePermissions: ACCESS.disciplines.manage,
  fetchList: (params, { departmentIds = [], }) => AdminDisciplinesService.getDisciplines({ ...params, departmentIds, }),
  remove: AdminDisciplinesService.delete,
  relatedQueryKeys: DISCIPLINE_LESSONS_INVALIDATE_KEYS,
  getItemLabel: (discipline) => discipline.name,
  FormModal: AdminDisciplineFormModal,
  DeleteDetails: DisciplineDeleteWarning,
  Filters: DisciplinesFilters,
  rowActions: [
    {
      key: 'materials',
      icon: <LuLink />,
      label: 'disciplines.materialsAction',
      Modal: AdminDisciplineMaterialsModal,
      isVisibleToReaders: true,
    },
  ],
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      dataBind: 'name',
      width: '24%',
    },
    {
      key: 'department',
      title: 'disciplines.columns.department',
      dataBind: 'departmentName',
      width: '18%',
    },
    {
      key: 'author',
      title: 'disciplines.columns.author',
      width: '16%',
      render: (discipline) => discipline.createdByTeacherName ?? '—',
    },
    {
      key: 'teachers',
      title: 'disciplines.columns.teachers',
      render: (discipline) => <DisciplineTeachersCell item={discipline} />,
    },
    {
      key: 'lessonsCount',
      title: 'disciplines.columns.lessonsCount',
      dataBind: 'lessonsCount',
      width: '12%',
      align: 'center',
    },
    {
      key: 'materialsCount',
      title: 'disciplines.columns.materialsCount',
      dataBind: 'materialsCount',
      width: '12%',
      align: 'center',
    },
  ],
});

const semestersDictionaryConfig = defineDictionary<ISemesterListItem>({
  icon: <LuCalendarRange />,
  queryKey: SemestersQueryKey.SemestersList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.semesters.read,
  managePermissions: ACCESS.semesters.manage,
  fetchList: SemestersService.getSemesters,
  remove: SemestersService.deleteSemester,
  getItemLabel: (semester) => semester.name,
  FormModal: SemesterFormModal,
  DeleteDetails: SemesterDeleteDetails,
  CalendarView: SemestersCalendar,
  relatedQueryKeys: SEMESTERS_INVALIDATE_KEYS,
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      render: (semester) => <SemesterNameCell semester={semester} />,
    },
    {
      key: 'dateFrom',
      title: 'semesters.columns.dateFrom',
      width: '15%',
      render: (semester) => formatSemesterDay(semester.dateFrom),
    },
    {
      key: 'dateTo',
      title: 'semesters.columns.dateTo',
      width: '15%',
      render: (semester) => formatSemesterDay(semester.dateTo),
    },
    {
      key: 'weeks',
      title: 'semesters.columns.weeks',
      width: '14%',
      align: 'center',
      render: (semester) => getSemesterWeeks(semester),
    },
    {
      key: 'lessonsCount',
      title: 'semesters.columns.lessonsCount',
      dataBind: 'lessonsCount',
      width: '12%',
      align: 'center',
    },
  ],
});

const rolesDictionaryConfig = defineDictionary<IRole>({
  icon: <LuShieldCheck />,
  queryKey: RolesQueryKey.RolesList,
  pageSize: PAGE_SIZE,
  readPermissions: ACCESS.roles.read,
  managePermissions: ACCESS.roles.manage,
  fetchList: RolesService.getRoles,
  remove: RolesService.deleteRole,
  getItemLabel: (role) => role.name,
  FormModal: RoleFormModal,
  rowLock: {
    isLocked: (role) => !role.canManage,
    reason: 'roles.locked',
  },
  columns: [
    {
      key: 'name',
      title: 'columns.name',
      dataBind: 'name',
      width: '22%',
    },
    {
      key: 'rolePriority',
      title: 'roles.columns.priority',
      dataBind: 'rolePriority',
      width: '10%',
      align: 'center',
    },
    {
      key: 'permissions',
      title: 'roles.columns.permissions',
      render: (role) => <ChipsCell items={role.permissions.map(getPermissionLabel)} />,
    },
  ],
});

/** Tab order on the dictionaries page. */
export const dictionariesConfig = {
  departments: departmentsDictionaryConfig,
  studentGroups: studentGroupsDictionaryConfig,
  groupTags: groupTagsDictionaryConfig,
  semesters: semestersDictionaryConfig,
  lessonTypes: lessonTypesDictionaryConfig,
  disciplines: disciplinesDictionaryConfig,
  roles: rolesDictionaryConfig,
};
