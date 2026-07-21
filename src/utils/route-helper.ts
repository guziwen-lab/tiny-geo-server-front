import type { Router, RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'
import type { Route } from '@/api/security/type.ts'
import { markRaw } from 'vue'
import { nanoid } from 'nanoid'

const modules = import.meta.glob('@/views/**/*.vue')
/**
 * 根据后端下发的路由生成 vue-router 能用的 RouteRecordRaw
 * - backendRoutes: 后端返回的路由数组
 * - componentMap: 可选的组件别名映射（例如 "Layout" -> Layout ）
 */
export function generateRoutes(
  backendRoutes: any[],
  componentMap: Record<string, any> = { Layout },
): RouteRecordRaw[] {
  const res: RouteRecordRaw[] = []

  const loadComponent = (comp: string) => {
    if (!comp) return undefined
    // 如果 comp 在 componentMap 中，直接使用该组件
    if (componentMap[comp]) return markRaw(componentMap[comp])

    comp = `/src/views${comp}/index.vue`

    const loader = modules[comp]
    if (!loader) {
      console.warn(`未找到组件: ${comp}`)
    }

    return loader
  }

  const transform = (node: Route): RouteRecordRaw => {
    const route: RouteRecordRaw = {
      path: node.path,
      name: node.name,
      ...(node.redirect ? { redirect: node.redirect } : {}),
    } as RouteRecordRaw

    route.meta = {
      title: node.title,
      hidden: node.hidden,
      icon: node.icon,
    }

    if (node.openStyle == 0 && hasChildren(node)) {
      // 内部打开，有下级就是Layout
      route.component = loadComponent('Layout')
    } else if (node.openStyle == 0 && !hasChildren(node) && !node.parentId) {
      // 内部打开，没有下级。给他创造一个父级Layout
    } else {
      // 外部打开
      route.component = loadComponent(node.path)
    }

    if (node.openStyle === 0) {
      // 内部在 Layout 中打开
      if (hasChildren(node)) {
        route.component = loadComponent('Layout')

        // 如果是布局组件且有子路由，则设置 redirect 到第一个子路由
        let firstChild: Route = node.children[0] as Route

        while (hasChildren(firstChild)) {
          firstChild = firstChild.children[0] as Route
        }

        route.redirect = firstChild.path.startsWith('/')
          ? firstChild.path
          : `${firstChild.path.replace(/\/$/, '')}/${firstChild.path}`
      } else {
        if (!node.parentId) {
          // 顶层且无子，给他创造一个父级Layout
          route.name = nanoid()
          route.component = loadComponent('Layout')
          const childRoute: RouteRecordRaw = {
            path: '', // 空路径：父路由匹配时直接渲染这个子路由
            name: node.name, // 保持 name，或 node.name + '_index' 以避免重复
            component: loadComponent(node.path),
            meta: { ...route.meta, dynamic: true },
          }
          route.children = [childRoute]
        } else {
          route.component = loadComponent(node.path)
        }
      }
    } else {
      route.component = loadComponent(node.path)
    }

    // children
    if (hasChildren(node)) {
      route.children = node.children.map((c: any) => transform(c))
    }

    route.meta.dynamic = true
    return route
  }

  backendRoutes.forEach((r) => res.push(transform(r)))
  return res
}

function hasChildren(node: Route): boolean {
  return node.children && node.children.length > 0
}

export function buildRoute(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  routes.forEach((r) => {
    // 如果是布局组件且有子路由，则设置 redirect 到第一个子路由
    if (
      r.component &&
      typeof r.component === 'function' &&
      /layout\/index\.vue/.test(String(r.component)) &&
      r.children &&
      r.children.length > 0 &&
      r.redirect === undefined
    ) {
      const firstChild = r.children[0]
      if (firstChild && firstChild.path) {
        // 生成完整路径（防止子路径以 / 开头导致错误）
        const redirectPath = firstChild.path.startsWith('/')
          ? firstChild.path
          : `${r.path.replace(/\/$/, '')}/${firstChild.path}`
        r.redirect = redirectPath
      }
    }
  })
  return routes
}

export function buildMenu(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  return routes
    .filter((r) => r.meta?.hidden !== true) // 过滤掉需要隐藏的路由
    .map((r) => {
      const item: any = {
        path: r.path,
        meta: r.meta || {},
      }

      if (r.children && r.children.length) {
        // 如果只有一个子路由且子路由是空路径（即用于直接渲染），视为没有子菜单
        if (r.children.length === 1 && r.children[0]?.path === '') {
          // 可以把子路由的 meta 覆盖到父上
          item.meta = { ...item.meta, ...r.children[0].meta }
          item.children = [] // 不作为展开菜单
        } else {
          // 有多个子路由：递归构造
          item.children = buildMenu(r.children)
        }
      }

      return item
    })
}

export function resetDynamicRoutes(router: Router) {
  const allRoutes = router.getRoutes()
  for (const r of allRoutes) {
    // 只移除我们打上了 meta.dynamic 的路由（确保静态路由不被误删）
    if (r.meta && (r.meta as any).dynamic) {
      // removeRoute 需要路由 name；有 name 才能移除
      if (r.name) {
        try {
          router.removeRoute(r.name)
        } catch {
          // ignore
        }
      }
    }
  }
}

export async function refreshDynamicRoutes(
  routes: RouteRecordRaw[] = [],
  router: Router,
): Promise<boolean> {
  try {
    // 清除旧动态路由
    resetDynamicRoutes(router)

    // 转换并注册（buildRoute 应返回 RouteRecordRaw[] 并对 component 做处理）
    routes.forEach((r) => router.addRoute(r))

    // 如果当前在某个被删除的路由上，跳到首页（或 404）
    const currentMatched = router.currentRoute.value.matched
    if (!currentMatched || currentMatched.length === 0) {
      // 当前路由已无法匹配：跳转首页（也可跳 404）
      router.replace({ path: '/home' }).catch(() => {})
    }

    return true
  } catch (err) {
    console.error('刷新动态路由失败', err)
    return false
  }
}
