import type { Role } from '@/api/acl/role/type.ts'
import type { DepartmentEntity } from '@/api/acl/department/type.ts'

export interface User {
  userId?: string
  username?: string
  password?: string
  nickname?: string
  avatar?: string
  createTime?: string
  updateTime?: string
  roleNames?: string[]
  roleEntities?: Role[]
  departmentEntities?: DepartmentEntity[]
}

export interface UserParam extends User {
  roleIds?: string[]
  deptIds?: string[]
}
