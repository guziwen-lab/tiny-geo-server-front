// layout组件相关配置仓库
import { defineStore } from 'pinia'

const useLayoutSettingStore = defineStore('layoutSetting', {
  state: () => ({
    isCollapse: false,
    refresh: false,
  }),
  actions: {
    toggleCollapse() {
      this.isCollapse = !this.isCollapse
    },
    toggleRefresh() {
      this.refresh = !this.refresh
    },
  },
  getters: {},
})

export default useLayoutSettingStore
