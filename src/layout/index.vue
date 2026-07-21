<template>
  <div class="layout_container">
    <div class="layout_slider" :class="{ fold: isCollapse }">
      <Logo />
      <el-scrollbar class="scrollbar">
        <Menu :menuList="userStore.menuRoutes" />
      </el-scrollbar>
    </div>
    <div class="layout_navbar" :class="{ fold: isCollapse }">
      <Navbar />
    </div>
    <div class="layout_main" :class="{ fold: isCollapse }">
      <Main />
    </div>
  </div>
</template>

<script setup lang="ts">
import Logo from './logo/index.vue'
import Menu from './menu/index.vue'
import Main from './main/index.vue'
import Navbar from './navbar/index.vue'
import useUserStore from '@/store/modules/user.ts'
import useLayoutSettingStore from '@/store/modules/layout-setting.ts'
import { storeToRefs } from 'pinia'

let userStore = useUserStore()

let layoutSettingStore = useLayoutSettingStore()
const { isCollapse } = storeToRefs(layoutSettingStore)
</script>

<style scoped lang="scss">
.layout_container {
  width: 100%;
  height: 100vh;

  .layout_slider {
    width: $base-menu-width;
    background-color: var(--base-menu-background-color);
    height: 100vh;
    transition: width 0.2s ease;

    .scrollbar {
      width: 100%;
      height: calc(100vh - $base-menu-logo-height - 30px);
    }

    &.fold {
      width: $base-menu-width-min;
    }
  }

  .layout_navbar {
    position: absolute;
    top: 0;
    left: $base-menu-width;
    width: calc(100% - $base-menu-width);
    height: $base-navbar-height;
    transition: all 0.2s ease;

    &.fold {
      width: calc(100% - $base-menu-width-min);
      left: $base-menu-width-min;
    }
  }

  .layout_main {
    position: absolute;
    width: calc(100% - $base-menu-width - 40px);
    height: calc(100vh - $base-navbar-height - 40px);
    top: $base-navbar-height;
    left: $base-menu-width;
    padding: 20px;
    overflow: auto;
    transition: all 0.2s;

    &.fold {
      width: calc(100% - $base-menu-width-min - 40px);
      left: $base-menu-width-min;
    }
  }
}
</style>
