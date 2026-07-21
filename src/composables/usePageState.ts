import { reactive, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { debounce } from 'lodash'

/**
 * 自动序列化 Date -> ISO，恢复时把 ISO 字符串再转成 Date。
 */
function serialize(obj: any) {
  return JSON.stringify(obj, (_, v) =>
    v instanceof Date ? { __isDate: true, value: v.toISOString() } : v,
  )
}

function deserialize<T>(str: string): Partial<T> {
  try {
    const parsed = JSON.parse(str)
    // restore date markers
    const revive = (v: any) => {
      if (v && typeof v === 'object') {
        if (v.__isDate && typeof v.value === 'string') return new Date(v.value)
        for (const k of Object.keys(v)) v[k] = revive(v[k])
      }
      return v
    }
    return revive(parsed)
  } catch {
    return {}
  }
}

/**
 * usePageState
 * @param namespace 可选：用于细分同一路由下多个状态，默认使用 'default'
 * @param defaults 默认值（会作为 reactive 返回）
 */
export function usePageState<T extends Record<string, any>>(
  defaults: T,
  namespace = 'default',
) {
  const route = useRoute()
  // key 用路由 name 或 path + namespace，确保不同二级路由自动分隔
  const routeId = (route.name || route.path || 'unknown').toString()
  const key = `page_state:${routeId}:${namespace}`

  // 创建 reactive 状态（使用 defaults 的副本）
  const state = reactive<T>({ ...defaults } as T)

  // 先恢复（如果有）
  onMounted(() => {
    const saved = sessionStorage.getItem(key)
    if (saved) {
      const obj = deserialize<T>(saved)
      // 只覆盖存在于 defaults 的键，避免注入未知字段
      Object.keys(defaults).forEach((k) => {
        if (obj && k in obj) {
          state[k] = obj[k]
        }
      })
    }
  })

  const saveState = debounce((val) => {
    sessionStorage.setItem(key, serialize(val))
  }, 300) // 300ms 防抖时间

  // 深度监听并保存
  watch(
    state,
    (val) => {
      saveState(val)
    },
    { deep: true },
  )

  return state
}
export default usePageState
