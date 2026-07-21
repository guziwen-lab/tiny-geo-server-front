<template>
  <el-card>
    <el-form :inline="true" class="form">
      <div class="form-left">
        <slot name="left" />
      </div>
      <div class="form-right">
        <slot name="right" />
      </div>
    </el-form>
  </el-card>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
@use '@/styles/layout-form';
</style>
