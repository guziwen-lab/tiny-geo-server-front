import { get, post, put } from '@/utils/http.ts'
import type { Role } from '@/api/acl/role/type.ts'
import type { PageParams } from '@/api/type.ts'
import type { Page } from '@/api/type.ts'

enum API {
  ALl_ROLE_URL = '/sys/role/all',
  ROLE_PAGE_URL = '/sys/role/list',
  ROLE_INFO_URL = '/sys/role/info',
  ROLE_SAVE_URL = '/sys/role/save',
  ROLE_UPDATE_URL = '/sys/role/update',
  ROLE_DELETE_URL = '/sys/role/delete',
}

export const reqAllRoles = () => get<Role[]>(API.ALl_ROLE_URL)
export const reqRolePage = (data: PageParams) =>
  post<Page<Role>>(API.ROLE_PAGE_URL, data)
export const reqRoleInfo = (id: string) =>
  get<Role>(`${API.ROLE_INFO_URL}/${id}`)
export const reqRoleSave = (data: Role) => post<string>(API.ROLE_SAVE_URL, data)
export const reqRoleUpdate = (data: Role) =>
  put<void>(API.ROLE_UPDATE_URL, data)
export const reqRoleDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<void>(API.ROLE_DELETE_URL, idList)
}
