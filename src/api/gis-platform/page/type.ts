export interface Feature {
  id?: string
  name?: string
  geoJson?: string
  properties?: object
  createTime?: string
}

export interface BboxQueryDTO {
  minX: number
  minY: number
  maxX: number
  maxY: number
}
