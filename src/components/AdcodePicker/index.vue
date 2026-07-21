<template>
  <el-tree-select
    class="select"
    v-model="selected"
    :data="list"
    node-key="code"
    :props="defaultProps"
    :check-strictly="true"
    :multiple="isMultiple"
    :show-checkbox="isMultiple"
    collapse-tags
    collapse-tags-tooltip
    :max-collapse-tags="maxCollapseTags"
    clearable
  />
</template>

<script setup lang="ts">
import { onMounted, reactive, computed } from 'vue'
import type { DictItemEntity } from '@/api/dictionary/type.ts'
import { reqAdcodeTree } from '@/api/adcode'

interface Props {
  modelValue: string[]
  adcode?: string
  isMultiple?: boolean
  maxCollapseTags?: number
}
const {
  modelValue,
  adcode,
  isMultiple = true,
  maxCollapseTags = 2,
} = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string[]): void
}>()

const defaultProps = {
  label: 'name',
  children: 'children',
}

const list = reactive<DictItemEntity[]>([])
const getTree = async () => {
  const tree = await reqAdcodeTree(adcode)
  list.splice(0, list.length, ...(tree || []))
}
onMounted(() => {
  getTree()
})

const selected = computed<string[]>({
  get() {
    return modelValue
  },
  set(v: string[]) {
    emit('update:modelValue', v)
  },
})
</script>

<style scoped lang="scss">
.select {
  width: 200px;
}
</style>
