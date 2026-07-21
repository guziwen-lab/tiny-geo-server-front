import type { Menu } from '@/api/acl/menu/type.ts'

export interface LoginForm {
  username: string
  password: string
  captcha: string
  uuid: string
}

export interface User {
  userId: string
  avatar: string
  username: string
  password: string
  createTime: string
  updateTime: string
  nickname: string
  roles: string[]
  stringPermissions: string[]
  permissionNames: string[]
  permissionEntities: Menu[]
  buttons: string[]
  token: string
}

export interface Route {
  permissionId: string
  parentId: string
  path: string
  redirect: string
  name: string

  title: string
  hidden: boolean
  icon: string
  dynamic: boolean
  openStyle: number

  children: Route[]
}
