export interface Page<T> {
  current: number
  pages: number
  records: T[]
  size: number
  total: number
}

export interface PageParams {
  current?: number
  size?: number
  startTime?: string
  endTime?: string
  keyword?: string
}
