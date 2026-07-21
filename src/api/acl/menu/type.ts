export interface Menu {
  permissionId?: string
  parentId?: string
  name?: string
  permsKey?: string
  level?: number
  sort?: number
  url?: string
  type?: number
  icon?: string
  hidden?: number
  openStyle?: number
  createTime?: string
  updateTime?: string
  version?: number
  children?: Menu[]
}
