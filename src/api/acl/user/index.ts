import { get, post, put } from '@/utils/http.ts'
import type { User } from '@/api/acl/user/type.ts'
import type { PageParams } from '@/api/type.ts'
import type { Page } from '@/api/type.ts'

enum API {
  USER_PAGE_URL = '/sys/user/list',
  USER_INFO_URL = '/sys/user/info',
  USER_SAVE_URL = '/sys/user/save',
  USER_UPDATE_URL = '/sys/user/update',
  USER_DELETE_URL = '/sys/user/delete',
  USER_UNLOCK_URL = '/sys/user/unlock',
}

export const reqUserPage = (data: PageParams) =>
  post<Page<User>>(API.USER_PAGE_URL, data)
export const reqUserInfo = (id: string) =>
  get<User>(`${API.USER_INFO_URL}/${id}`)
export const reqUserSave = (data: User) => post<string>(API.USER_SAVE_URL, data)
export const reqUserUpdate = (data: User) =>
  put<void>(API.USER_UPDATE_URL, data)
export const reqUserDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<void>(API.USER_DELETE_URL, idList)
}
export const reqUserUnlock = (id: string) =>
  put<void>(`${API.USER_UNLOCK_URL}/${id}`, id)
