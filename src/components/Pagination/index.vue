<template>
  <el-pagination
    :current-page="current"
    :page-size="size"
    :page-sizes="pageSizes"
    layout="sizes, prev, pager, next, jumper, ->, total"
    :total="total"
    class="pagination"
    @update:current-page="onCurrentChange"
    @update:page-size="onSizeChange"
  />
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import { nextTick } from 'vue'

defineProps({
  current: {
    type: Number,
    default: 1,
  },
  size: {
    type: Number,
    default: 10,
  },
  total: {
    type: Number,
    default: 50,
  },
  pageSizes: {
    type: Array as PropType<number[]>,
    default: () => [10, 20, 50, 100],
  },
})

const emit = defineEmits(['update:current', 'update:size'])

const onCurrentChange = (page: number) => emit('update:current', page)
const onSizeChange = async (size: number) => {
  await nextTick()
  emit('update:size', size)
  emit('update:current', 1)
}
</script>

<style scoped></style>
