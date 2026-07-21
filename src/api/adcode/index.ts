import type { AdministrativeDivisionCodeEntity } from '@/api/adcode/type.ts'
import { get } from '@/utils/http.ts'

enum API {
  ADCODE_TREE_ALL_URL = '/sys/administrativedivisioncode/tree/all',
  ADCODE_TREE_URL = '/sys/administrativedivisioncode/tree',
}

export const reqAdcodeAllTree = () =>
  get<AdministrativeDivisionCodeEntity[]>(API.ADCODE_TREE_ALL_URL)
export const reqAdcodeTree = (adcode?: string) =>
  get<AdministrativeDivisionCodeEntity[]>(API.ADCODE_TREE_URL, {
    params: { adcode },
  })
