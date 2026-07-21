import type { PageParams } from '@/api/type.ts'
export interface DepartmentEntity {
  /**
   * 部门ID
   */
  id?: string

  /**
   * 上级部门ID
   */
  parentId?: string

  /**
   * 部门名称
   */
  name?: string

  /**
   * 部门编码
   */
  code?: string

  /**
   * 部门层级
   */
  depth?: number

  /**
   * 排序
   */
  sortOrder?: number

  /**
   * 是否启用
   */
  isActive?: boolean

  /**
   * 扩展字段
   */
  metadata?: object

  /**
   * 备注
   */
  remark?: string

  /**
   * 创建时间
   */
  createdAt?: string

  /**
   * 更新时间
   */
  updatedAt?: string

  /**
   * 是否有子部门
   */
  hasChildren?: boolean

  /**
   * 子部门
   */
  children?: DepartmentEntity[]
}

export interface DeptPageParams extends PageParams {
  isActive?: boolean
}
