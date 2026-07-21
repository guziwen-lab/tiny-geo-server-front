import { createRouter, createWebHistory } from 'vue-router'
import { constantRoutes } from './const-routes.ts'
import useUserStore from '@/store/modules/user.ts'
import pinia from '@/store'

const userStore = useUserStore(pinia)

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [],
  scrollBehavior() {
    return {
      top: 0,
      left: 0,
    }
  },
})

constantRoutes.forEach((r) => router.addRoute(r))

if (userStore.token) {
  try {
    const routes = await userStore.getUserRoutes(router)
    routes.forEach((r) => router.addRoute(r))
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    try {
      await userStore.logout(router)
    } catch {
      /* empty */
    }
    await router.replace('/login')
  }
}

console.debug('所有路由：', router.getRoutes())

export default router
