<template>
  <div class="logo" v-if="!setting.logoHidden" @click="goHome">
    <img :src="setting.logo" alt="logo" />
    <span v-if="!isCollapse">{{ setting.title }}</span>
  </div>
</template>

<script setup lang="ts">
import setting from '@/setting.ts'
import useLayoutSettingStore from '@/store/modules/layout-setting.ts'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

const router = useRouter()
const goHome = () => {
  router.push('/')
}

const layoutSettingStore = useLayoutSettingStore()
const { isCollapse } = storeToRefs(layoutSettingStore)
</script>

<style scoped lang="scss">
.logo {
  width: auto;
  height: $base-menu-logo-height;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px 15px 15px 12px;
  gap: 10px;
  cursor: pointer;

  img {
    width: 45px;
    height: 45px;
  }

  span {
    font-size: $base-menu-logo-title-font-size;
    white-space: normal;
    text-align: center;
    max-width: 150px;
  }
}
</style>
