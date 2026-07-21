<template>
  <div class="navbar">
    <Breadcrumb />
    <Setting />
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from './breadcrumb/index.vue'
import Setting from './setting/index.vue'
</script>

<style scoped lang="scss">
.navbar {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
  /* 这里不写背景渐变，交由全局变量控制 */
  background-image: linear-gradient(
    to right,
    var(--navbar-start),
    var(--navbar-end)
  );
}
</style>
