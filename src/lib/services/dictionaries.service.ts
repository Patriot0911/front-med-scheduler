import type { IDictionaryItem, ITeacherDictionaryItem } from '@/interfaces/dictionaries/dictionary-items';
import type { ISemester } from '@/interfaces/dictionaries/semesters';
import type { IDisciplineDictionaryItem } from '@/interfaces/disciplines/discipline';
import type { Permission } from '@/interfaces/auth/permission';
import { apiClient } from '../axios';

/** Lightweight `/dictionaries/*` endpoints: options for selects and id → name labels. */
export enum DictionaryQueryKey {
  Permissions = 'dictionaryPermissions',
  GroupTags = 'dictionaryGroupTags',
  Teachers = 'dictionaryTeachers',
  Departments = 'dictionaryDepartments',
  Roles = 'dictionaryRoles',
  StudentGroups = 'dictionaryStudentGroups',
  LessonGroups = 'dictionaryLessonGroups',
  Semesters = 'dictionarySemesters',
  LessonTypes = 'dictionaryLessonTypes',
  Disciplines = 'dictionaryDisciplines',
};

class DictionariesService {
  static async getPermissions(): Promise<Permission[]> {
    return apiClient.get('/dictionaries/permissions');
  }

  static async getGroupTags(): Promise<IDictionaryItem[]> {
    return apiClient.get('/dictionaries/group-tags');
  }

  static async getTeachers(): Promise<ITeacherDictionaryItem[]> {
    return apiClient.get('/dictionaries/teachers');
  }

  static async getDepartments(): Promise<IDictionaryItem[]> {
    return apiClient.get('/dictionaries/departments');
  }

  static async getRoles(): Promise<IDictionaryItem[]> {
    return apiClient.get('/dictionaries/roles');
  }

  static async getStudentGroups(): Promise<IDictionaryItem[]> {
    return apiClient.get('/dictionaries/group');
  }

  static async getLessonGroups(): Promise<IDictionaryItem[]> {
    return apiClient.get('/dictionaries/lesson-groups');
  }

  /** Sorted by `dateFrom` */
  static async getSemesters(): Promise<ISemester[]> {
    return apiClient.get('/dictionaries/semesters');
  }

  static async getLessonTypes(): Promise<IDictionaryItem[]> {
    return apiClient.get('/dictionaries/lesson-types');
  }

  static async getDisciplines(): Promise<IDisciplineDictionaryItem[]> {
    return apiClient.get('/dictionaries/disciplines');
  }
}

export default DictionariesService;
