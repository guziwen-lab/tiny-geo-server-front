import { get, post, put } from '@/utils/http.ts'
import type {
  DictDTO,
  DictEntity,
  DictItemEntity,
} from '@/api/dictionary/type.ts'
import type { Page, PageParams } from '@/api/type.ts'

enum API {
  DICT_PAGE_URL = '/sys/dict/page',
  DICT_INFO_URL = '/sys/dict/info',
  DICT_SAVE_URL = '/sys/dict/save',
  DICT_UPDATE_URL = '/sys/dict/update',
  DICT_DELETE_URL = '/sys/dict/delete',
  DICT_ITEM_TREE_URL = '/sys/dict/tree',
  DICT_ITEM_INFO_URL = '/sys/dictitem/info',
  DICT_ITEM_SAVE_URL = '/sys/dictitem/save',
  DICT_ITEM_DELETE_URL = '/sys/dictitem/delete',
  DICT_ITEM_UPDATE_URL = '/sys/dictitem/update',
}

export const reqDictPage = (data: PageParams) =>
  post<Page<DictEntity>>(API.DICT_PAGE_URL, data)
export const reqDictInfo = (id: string) =>
  get<DictEntity>(`${API.DICT_INFO_URL}/${id}`)
export const reqDictSave = (data: DictEntity) =>
  post<string>(API.DICT_SAVE_URL, data)
export const reqDictUpdate = (data: DictEntity) =>
  put<void>(API.DICT_UPDATE_URL, data)
export const reqDictDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<void>(API.DICT_DELETE_URL, idList)
}
export const reqDictItemTree = (dto: DictDTO) =>
  post<DictItemEntity[]>(API.DICT_ITEM_TREE_URL, dto)
export const reqDictItemInfo = (id: string) =>
  get<DictItemEntity>(`${API.DICT_ITEM_INFO_URL}/${id}`)
export const reqDictItemSave = (data: DictItemEntity) =>
  post<string>(API.DICT_ITEM_SAVE_URL, data)
export const reqDictItemUpdate = (data: DictItemEntity) =>
  put<void>(API.DICT_ITEM_UPDATE_URL, data)
export const reqDictItemDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<void>(API.DICT_ITEM_DELETE_URL, idList)
}
