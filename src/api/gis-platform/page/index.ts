import { get, post } from '@/utils/http.ts'
import type { BboxQueryDTO, Feature } from '@/api/gis-platform/page/type.ts'
import type { PageParams } from '@/api/type.ts'
import type { Page } from '@/api/type.ts'

enum API {
  FEATURE_PAGE_URL = '/platform/feature/page',
  FEATURE_DELETE_URL = '/platform/feature/delete',
  FEATURE_INFO_URL = '/platform/feature/info',
  BBOX_QUERY_URL = '/platform/feature/bbox',
}

export const reqFeaturePage = (data: PageParams) =>
  post<Page<Feature>>(API.FEATURE_PAGE_URL, data)
export const reqFeatureDelete = (ids: string | string[]) => {
  const idList = Array.isArray(ids) ? ids : [ids]
  return post<void>(API.FEATURE_DELETE_URL, idList)
}
export const reqFeatureInfo = (id: string) =>
  get<Feature>(`${API.FEATURE_INFO_URL}/${id}`)
export const reqBbox = (dto: BboxQueryDTO) =>
  post<Feature[]>(API.BBOX_QUERY_URL, dto)
