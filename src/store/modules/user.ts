import { defineStore } from 'pinia'
import {
  reqCaptcha,
  reqLogin,
  reqLogout,
  reqUserInfo,
  reqUserRoutes,
} from '@/api/security'
import type { LoginForm, User } from '@/api/security/type.ts'
import { getToken, removeToken, setToken } from '@/utils/token.ts'
import { getFileUrl } from '@/api/file'
import defaultAvatar from '@/assets/default-avatar.svg'
import {
  generateRoutes,
  buildMenu,
  refreshDynamicRoutes,
  resetDynamicRoutes,
} from '@/utils/route-helper.ts'
import type { Router, RouteRecordRaw } from 'vue-router'
import { constantRoutes } from '@/router/const-routes.ts'

export const useUserStore = defineStore('user', () => {
  // --- state ---
  const token = ref(getToken())
  const user = ref<User | undefined>()
  const menuRoutes = ref<RouteRecordRaw[]>([])
  const avatarUrl = ref(defaultAvatar)
  const routes = ref<RouteRecordRaw[]>([])

  // --- actions ---
  async function getCaptcha(uuid: string) {
    const blob = await reqCaptcha(uuid)
    return URL.createObjectURL(blob)
  }

  async function login(data: LoginForm) {
    const res = await reqLogin(data)
    token.value = res
    setToken(res)
    return res
  }

  async function getUserInfo() {
    const res = await reqUserInfo()
    user.value = res
    return res
  }

  async function getUserRoutes(router: Router) {
    const res = await reqUserRoutes()
    routes.value = generateRoutes(res)

    await refreshDynamicRoutes(routes.value, router)
    refreshMenus()

    return routes.value
  }

  async function getUserInfoAndRoutes(router: Router) {
    await Promise.all([getUserInfo(), getUserRoutes(router)])
  }

  function refreshMenus() {
    const tmp: RouteRecordRaw[] = []
    constantRoutes.forEach((r) => {
      tmp.push(r)
    })
    routes.value.forEach((r) => {
      tmp.push(r)
    })

    menuRoutes.value = buildMenu(tmp)
  }

  async function logout(router: Router) {
    try {
      await reqLogout()
    } catch {
      // ignore
    }
    token.value = ''
    user.value = undefined
    avatarUrl.value = defaultAvatar
    resetDynamicRoutes(router)
    menuRoutes.value = []
    removeToken()
  }

  async function loadAvatar() {
    if (user.value?.avatar) {
      try {
        avatarUrl.value = await getFileUrl(user.value.avatar)
      } catch {
        avatarUrl.value = defaultAvatar
      }
    } else {
      avatarUrl.value = defaultAvatar
    }
  }

  // 自动监听 user.avatar 变化
  watch(
    () => user.value?.avatar,
    () => loadAvatar(),
    { immediate: true },
  )

  return {
    token,
    user,
    menuRoutes,
    avatarUrl,
    getCaptcha,
    login,
    getUserInfo,
    getUserRoutes,
    getUserInfoAndRoutes,
    logout,
    loadAvatar,
  }
})

export default useUserStore
