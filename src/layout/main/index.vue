<template>
  <router-view v-slot="{ Component }">
    <transition name="fade" mode="out-in">
      <div v-if="flag" :key="route.fullPath" class="view-wrapper">
        <component :is="Component" />
      </div>
    </transition>
  </router-view>
</template>

<script setup lang="ts">
import { watch, ref, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import useLayoutSettingStore from '@/store/modules/layout-setting.ts'

let flag = ref(true)
const route = useRoute()

let layoutSettingStore = useLayoutSettingStore()
watch(
  () => layoutSettingStore.refresh,
  () => {
    flag.value = false
    nextTick(() => {
      flag.value = true
    })
  },
)
</script>

<style scoped lang="scss">
.fade-enter-from {
  opacity: 0;
  transform: scale(0.95);
}
.fade-enter-active {
  transition: all 0.2s;
}
.fade-enter-to {
  opacity: 1;
  transform: scale(1);
}

.fade-leave-from {
  opacity: 1;
  transform: scale(1);
}
.fade-leave-active {
  transition: all 0.2s;
}
.fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.view-wrapper {
  width: 100%;
  height: 100%;
}
</style>
