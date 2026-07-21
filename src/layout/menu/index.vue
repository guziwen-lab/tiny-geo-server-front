<template>
  <el-menu :default-active="$route.path" router :collapse="isCollapse">
    <MenuItem :menuList="menuList" />
  </el-menu>
</template>

<script setup lang="ts">
import MenuItem from '@/layout/menu/MenuItem.vue'
import { useRoute } from 'vue-router'
import useLayoutSettingStore from '@/store/modules/layout-setting.ts'
import { storeToRefs } from 'pinia'

defineProps(['menuList'])

let $route = useRoute()

let layoutSettingStore = useLayoutSettingStore()
const { isCollapse } = storeToRefs(layoutSettingStore)
</script>

<style scoped lang="scss">
.el-menu {
  --el-menu-bg-color: var(--base-menu-background-color);
  --el-menu-text-color: white;
  --el-menu-active-color: var(--base-menu-active-color);
  --el-menu-hover-bg-color: var(--base-menu-hover-bg-color);
  border-right: none;
}
</style>
