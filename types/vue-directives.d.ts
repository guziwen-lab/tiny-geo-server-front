export {}
declare module 'vue' {
  interface HTMLAttributes {
    'v-perms'?: string
  }
}

declare module '@vue/runtime-core' {
  export interface ComponentCustomProperties {
    // 可放置全局属性
    vPerms:vPerms
  }
}

