export interface AdministrativeDivisionCodeEntity {
  id: string
  code: string
  pcode: string
  name: string
  level: number
  createTime: string
  updateTime: string
  children: AdministrativeDivisionCodeEntity[]
}
