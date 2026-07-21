<template>
  <template v-for="(item, index) in menuList" :key="index">
    <el-sub-menu
      v-if="item.children && item.children.length && !item.meta?.hidden"
      :index="item.path"
    >
      <template #title>
        <el-icon v-if="item.meta?.icon">
          <component :is="item.meta.icon" />
        </el-icon>
        <span>{{ item.meta?.title || '' }}</span>
      </template>
      <MenuItem :menuList="item.children" />
    </el-sub-menu>
    <el-menu-item v-else-if="!item.meta?.hidden" :index="item.path">
      <el-icon v-if="item.meta?.icon">
        <component :is="item.meta.icon" />
      </el-icon>
      <template #title>
        <span>{{ item.meta?.title || '' }}</span>
      </template>
    </el-menu-item>
  </template>
</template>

<script setup lang="ts" name="MenuItem">
defineProps(['menuList'])
</script>

<style scoped lang="scss"></style>
