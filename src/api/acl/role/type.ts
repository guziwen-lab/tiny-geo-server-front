import type { Menu } from '@/api/acl/menu/type.ts'

export interface Role {
  roleId?: string
  roleName?: string
  remark?: string
  createTime?: string
  updateTime?: string
  permissions?: Menu[]
}

export interface RoleParam extends Role {
  permissionIds?: string[]
}
