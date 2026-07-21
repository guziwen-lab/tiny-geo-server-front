import { get, post, put } from '@/utils/http.ts'
import type { Menu } from '@/api/acl/menu/type.ts'

enum API {
  ALL_PERMISSION_URL = '/sys/permission/all',
  PERMISSION_INFO_URL = '/sys/permission/info',
  PERMISSION_SAVE_URL = '/sys/permission/save',
  PERMISSION_UPDATE_URL = '/sys/permission/update',
  PERMISSION_BATCH_UPDATE_SORT_LEVEL_URL = '/sys/permission/batch/update/sort-level',
  PERMISSION_DELETE_URL = '/sys/permission/delete',
}

export const reqAllPermissions = () => get<Menu[]>(API.ALL_PERMISSION_URL)
export const reqPermissionInfo = (id: string) =>
  get<Menu>(`${API.PERMISSION_INFO_URL}/${id}`)
export const reqPermissionSave = (data: Menu) =>
  post<string>(API.PERMISSION_SAVE_URL, data)
export const reqPermissionUpdate = (data: Menu) =>
  put<null>(API.PERMISSION_UPDATE_URL, data)
export const reqPermissionBatchUpdateSortAndLevel = (data: Menu[]) =>
  put<null>(API.PERMISSION_BATCH_UPDATE_SORT_LEVEL_URL, data)
export const reqPermissionDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<Menu>(API.PERMISSION_DELETE_URL, idList)
}
