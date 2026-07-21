import type { Page } from '@/api/type.ts'
import { post, put, get } from '@/utils/http.ts'
import type {
  DepartmentEntity,
  DeptPageParams,
} from '@/api/acl/department/type.ts'

enum API {
  DEPT_PAGE_URL = '/sys/department/page',
  DEPT_SUBORDINATE_URL = '/sys/department/subordinate',
  DEPT_TREE_URL = '/sys/department/tree',
  DEPT_INFO_URL = '/sys/department/info',
  DEPT_SAVE_URL = '/sys/department/save',
  DEPT_UPDATE_URL = '/sys/department/update',
  DEPT_DELETE_URL = '/sys/department/delete',
}

export const reqDeptPage = (data: DeptPageParams) =>
  post<Page<DepartmentEntity>>(API.DEPT_PAGE_URL, data)
export const reqDeptSubordinate = (data: DeptPageParams) =>
  post<DepartmentEntity[]>(API.DEPT_SUBORDINATE_URL, data)
export const reqDeptTree = (isActive?: boolean) =>
  get<DepartmentEntity[]>(API.DEPT_TREE_URL, { params: { isActive } })
export const reqDeptInfo = (id: string) =>
  get<DepartmentEntity>(`${API.DEPT_INFO_URL}/${id}`)
export const reqDeptSave = (data: DepartmentEntity) =>
  post<string>(API.DEPT_SAVE_URL, data)
export const reqDeptUpdate = (data: DepartmentEntity) =>
  put<void>(API.DEPT_UPDATE_URL, data)
export const reqDeptDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<void>(API.DEPT_DELETE_URL, idList)
}
