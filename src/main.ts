import { createApp } from 'vue'
import 'virtual:svg-icons-register'
import App from '@/App.vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import globalComponents from '@/components'
import '@/styles/index.scss'
import router from '@/router'
import pinia from '@/store'
import directives from './directives'

const app = createApp(App)
app.use(globalComponents)
app.use(router)
app.use(pinia)
app.use(directives)

import '@/router/permission.ts'
app.mount('#app')
