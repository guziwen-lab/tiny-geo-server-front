<template>
  <div class="setting">
    <el-button :icon="Refresh" circle @click="refresh" />
    <el-button :icon="FullScreen" circle @click="fullScreen" />

    <el-popover
      placement="top-start"
      title="主题设置"
      :width="200"
      trigger="hover"
    >
      <el-form>
        <el-form-item label="主题">
          <el-color-picker
            :teleported="false"
            v-model="color"
            show-alpha
            :predefine="predefineColors"
          />
        </el-form-item>
        <el-form-item label="暗黑模式">
          <el-switch
            v-model="isDark"
            inline-prompt
            :active-icon="Moon"
            :inactive-icon="Sunny"
          />
        </el-form-item>

        <el-button type="primary" size="small" @click="onReset">还原</el-button>
      </el-form>
      <template #reference>
        <el-button :icon="Setting" circle />
      </template>
    </el-popover>

    <img class="avatar" :src="avatarUrl" alt="avatar" />
    <el-dropdown>
      <span class="dropdown-link">
        {{ user?.username }}
        <el-icon>
          <arrow-down />
        </el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import {
  FullScreen,
  Moon,
  Refresh,
  Setting,
  Sunny,
} from '@element-plus/icons-vue'
import useLayoutSettingStore from '@/store/modules/layout-setting.ts'
import useUserStore from '@/store/modules/user.ts'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { onMounted, ref, watch } from 'vue'

let userStore = useUserStore()
const { user, avatarUrl } = storeToRefs(userStore)

let layoutSettingStore = useLayoutSettingStore()

const refresh = () => {
  layoutSettingStore.toggleRefresh()
  userStore.getUserInfoAndRoutes(router)
}

const fullScreen = () => {
  let isFullScreen = document.fullscreenElement
  if (isFullScreen) {
    document.exitFullscreen()
  } else {
    document.documentElement.requestFullscreen()
  }
}

let router = useRouter()
let route = useRoute()
const logout = async () => {
  try {
    await userStore.logout(router)
  } finally {
    await router.push({
      path: '/login',
      query: { redirect: route.path },
    })
  }
}

/**
 * 持久化 key
 */
const THEME_COLOR_KEY = 'app-theme-color'
const DARK_MODE_KEY = 'app-theme-dark'

/**
 * 主题色
 */
const color = ref('#409EFF')
const predefineColors = ref([
  '#ff4500',
  '#ff8c00',
  '#ffd700',
  '#90ee90',
  '#00ced1',
  '#1e90ff',
  '#c71585',
  'rgba(255, 69, 0, 0.68)',
  'rgb(255, 120, 0)',
  'hsv(51, 100, 98)',
  'hsva(120, 40, 94, 0.5)',
  'hsl(181, 100%, 37%)',
  'hsla(209, 100%, 56%, 0.73)',
  '#c7158577',
])

function applyThemeColor(c: string) {
  document.documentElement.style.setProperty('--el-color-primary', c)
}

function saveThemeColor(c: string) {
  try {
    localStorage.setItem(THEME_COLOR_KEY, c)
  } catch {
    //
  }
}

/** 主题色：变更时应用并持久化 */
watch(color, (c) => {
  applyThemeColor(c)
  saveThemeColor(c)
})

/**
 * 暗黑模式
 */
const isDark = ref<boolean>(false)

function applyDarkMode(enabled: boolean) {
  const html = document.documentElement
  html.classList.toggle('dark', enabled)
}

function saveDarkMode(enabled: boolean) {
  try {
    localStorage.setItem(DARK_MODE_KEY, JSON.stringify(enabled))
  } catch {
    //
  }
}

/** 暗黑：变更时应用并持久化 */
watch(isDark, (val) => {
  applyDarkMode(val)
  saveDarkMode(val)
})

const onReset = () => {
  color.value = '#409EFF'
  isDark.value = false
  document.documentElement.style.setProperty('--el-color-primary', color.value)
  document.documentElement.classList.remove('dark')
}

/**
 * 系统媒体查询对象与监听器引用
 */
let mediaQuery: MediaQueryList | null = null
let mediaListener: ((e: MediaQueryListEvent) => void) | null = null

onMounted(() => {
  try {
    const savedColor = localStorage.getItem(THEME_COLOR_KEY)
    if (savedColor) {
      color.value = savedColor
      applyThemeColor(savedColor)
    } else {
      applyThemeColor(color.value)
    }

    const saveIsDark = localStorage.getItem(DARK_MODE_KEY)
    if (saveIsDark) {
      isDark.value = JSON.parse(saveIsDark)
      applyDarkMode(isDark.value)
    } else {
      applyDarkMode(isDark.value)
    }

    if (window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

      // 监听系统颜色模式变化，系统变化直接覆盖 isDark
      mediaListener = (e: MediaQueryListEvent) => {
        isDark.value = e.matches
        applyDarkMode(e.matches)
      }
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', mediaListener)
      }
    }
  } catch {
    applyThemeColor(color.value)
    applyDarkMode(isDark.value)
  }
})
</script>

<style scoped lang="scss">
.setting {
  display: flex;
  align-items: center;
  margin-right: 20px;

  .dropdown-link {
    display: inline-flex;
    font-size: 16px;
    align-items: center;
    gap: 6px;
  }

  .avatar {
    width: 32px;
    height: 32px;
    margin-left: 20px;
    margin-right: 10px;
    border-radius: 50%;
    border: #bababa solid 1px;
  }
}
</style>
