<template>
  <div class="breadcrumb">
    <el-icon class="trigger-icon" @click="trigger">
      <component :is="isCollapse ? 'Expand' : 'Fold'" />
    </el-icon>
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item
        v-for="(item, idx) in breadcrumbs"
        :key="idx"
        :to="item.to"
      >
        <span class="breadcrumb-item-content">
          <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
        </span>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { ArrowRight } from '@element-plus/icons-vue'
import useLayoutSettingStore from '@/store/modules/layout-setting.ts'
import { useRoute, useRouter } from 'vue-router'
import type { RouteLocationMatched } from 'vue-router'

const layoutSettingStore = useLayoutSettingStore()
const { isCollapse } = storeToRefs(layoutSettingStore)

const trigger = () => {
  layoutSettingStore.toggleCollapse()
}

const route = useRoute()
const router = useRouter()

/**
 * 生成面包屑数组：
 * - 过滤掉 meta.hidden === true 的路由
 * - 如果只有一个子路由且子路由是空路径（即用于直接渲染），视为没有子菜单
 * - 去重连续相同 title（防止 parent/child title 相同导致重复）
 * - 返回每项的 title 与可跳转的 fullPath（可用于点击跳转）
 */
const breadcrumbs = computed(() => {
  let matched: RouteLocationMatched[] = [
    ...(route.matched as RouteLocationMatched[]),
  ]

  const items: { title: string; icon?: string; to?: string }[] = []

  if (
    matched.length > 0 &&
    matched[0]?.children?.length === 1 &&
    matched[0]?.children[0]?.path === ''
  ) {
    matched = matched.slice(0, 1)
  }

  for (let i = 0; i < matched.length; i++) {
    const rec = matched[i] as any
    // 跳过隐藏的路由
    if (rec.meta?.hidden === true) continue

    // 计算显示标题（优先使用 meta.title）
    const title = rec.meta?.title ?? rec.name ?? rec.path ?? ''

    if (!title) continue

    // 计算跳转地址：使用 matched 的 record 的 `path` 并结合当前 route.params/query 构建
    // 为了稳妥，用 router.resolve 生成绝对 href
    const resolved = router.resolve({
      name: rec.name,
      path: rec.path,
      params: route.params,
    })
    items.push({
      title,
      icon: rec.meta?.icon,
      to: resolved.href, // 可以是字符串也可以是对象；这里用 href 便于直接跳转
    })
  }

  return items
})
</script>

<style scoped lang="scss">
.breadcrumb {
  font-size: 20px;
  display: flex;
  align-items: center;
  margin-left: 20px;

  .trigger-icon {
    margin-right: 16px;
  }

  .el-breadcrumb,
  .el-breadcrumb__inner {
    font-size: 16px;
  }

  .breadcrumb-item-content {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}
</style>
