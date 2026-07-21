import type { Directive } from 'vue'
import { useUserStore } from '@/store/modules/user' // 按你的路径调整

type PermInput = string

/** 把 shiro 风格 pattern（含 *）安全转为正则 */
function wildcardToRegExp(pattern: string): RegExp {
  // 转义正则特殊字符（除 *），注意包含 / 等要转义的
  const escaped = pattern.replace(/([.+?^${}()|[\]\\/])/g, '\\$1')
  const regexStr = '^' + escaped.replace(/\*/g, '.*') + '$'
  return new RegExp(regexStr)
}

/** userPerm（可能含 *）是否能覆盖传入的具体权限 perm */
function permPatternMatches(userPermPattern: string, perm: string): boolean {
  if (!userPermPattern) return false
  if (userPermPattern === perm) return true
  if (userPermPattern.includes('*')) {
    const re = wildcardToRegExp(userPermPattern)
    return re.test(perm)
  }
  return false
}

const vPerms: Directive<HTMLElement, PermInput> = {
  mounted: (el: HTMLElement, binding: DirectiveBinding<PermInput>) => {
    const { value } = binding
    const userStore = useUserStore()

    if (!value) {
      console.warn(
        'v-permission 缺少权限标识，如 v-permission="\'sys:user:add\'"',
      )
      return
    }

    if (!userStore.user) {
      if (el.parentNode) el.parentNode.removeChild(el)
      return
    }

    const perms = userStore.user.stringPermissions || []

    let has: boolean = false

    const targets = Array.isArray(value) ? value : [value]

    // 先做直接包含检查，再做通配符匹配
    for (const t of targets) {
      // 如果已经有匹配，跳过
      if (has) break

      // 精确匹配
      if (perms.includes(t)) {
        has = true
        break
      }

      // 遍历用户的每个权限 pattern，看是否覆盖目标 t（支持 sys:user:* 等）
      for (const up of perms) {
        if (permPatternMatches(up, t)) {
          has = true
          break
        }
      }
    }

    if (!has && el.parentNode) {
      el.parentNode.removeChild(el)
    }
  },
}

export default vPerms
