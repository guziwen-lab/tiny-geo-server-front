import type { RouteRecordRaw } from 'vue-router'
import type { User } from '@/api/security/type.ts'

export interface UserState {
  token: string | null
  menuRoutes: RouteRecordRaw[]
  user: User | undefined
  avatarUrl: string
}
