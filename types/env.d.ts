/// <reference types="vite/client" />

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, any>
  export default component
}

// 声明 vite-plugin-svg-icons 的虚拟模块
declare module 'virtual:svg-icons-register'

// 如果使用 unplugin-auto-import/unplugin-vue-components 生成的 dts，TypeScript 会拾取 types/ 下的 .d.ts