/**
 * 路由权限管理
 */
import router from '@/router/index.ts'
import nprogress from 'nprogress'
import 'nprogress/nprogress.css'
import useUserStore from '@/store/modules/user.ts'
import pinia from '@/store'
import setting from '@/setting.ts'

nprogress.configure({ showSpinner: false })

const userStore = useUserStore(pinia)

/**
 * 全局前置路由守卫————初始化的时候被调用、每次路由切换之前被调用
 */
router.beforeEach(async (to) => {
  nprogress.start()
  const isLogin = !!userStore.token
  if (isLogin) {
    if (!userStore.user) {
      try {
        await userStore.getUserInfo()
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) {
        void userStore.logout(router)
        return { path: '/login', query: { redirect: to.path } }
      }
    }

    if (to.path === '/login') {
      return '/'
    } else {
      return true
    }
  } else if (to.path === '/login') {
    return true
  } else {
    return { path: '/login', query: { redirect: to.path } }
  }
})

/**
 * 全局后置路由守卫————初始化的时候被调用、每次路由切换之后被调用
 */
router.afterEach((to) => {
  document.title = to.meta.title
    ? `${setting.title}-${to.meta.title}`
    : setting.title
  nprogress.done()
})
