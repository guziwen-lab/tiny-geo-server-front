import type { App } from 'vue'
import vPerms from './v-perms.ts'

export default {
  install(app: App) {
    app.directive('perms', vPerms)
  },
}
