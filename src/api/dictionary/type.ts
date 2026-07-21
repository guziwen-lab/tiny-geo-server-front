export interface DictEntity {
  /**
   * 主键
   */
  dictId?: string

  /**
   * 字典名称
   */
  name?: string

  /**
   * 字典描述
   */
  description?: string

  /**
   * 创建时间
   */
  createTime?: Date

  /**
   * 更新时间
   */
  updateTime?: Date
}

export interface DictItemEntity {
  /**
   * 主键
   */
  dictItemId?: string

  /**
   * 字典id
   */
  dictId?: string

  /**
   * 上级字典项id
   */
  parentId?: string

  /**
   * 字典项名称
   */
  name?: string

  /**
   * 字典项编码
   */
  code?: string

  /**
   * 排序
   */
  sort?: number

  /**
   * 创建时间
   */
  createTime?: string

  /**
   * 更新时间
   */
  updateTime?: string

  /**
   * 子节点
   */
  children?: DictItemEntity[]
}

export interface DictDTO {
  dictId?: string
  name?: string
}
