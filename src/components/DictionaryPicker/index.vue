<template>
  <el-tree-select
    class="select"
    v-model="selected"
    :data="dictItems"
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
import { reqDictItemTree } from '@/api/dictionary'
import { onMounted, reactive, computed } from 'vue'
import type { DictItemEntity } from '@/api/dictionary/type.ts'

interface Props {
  modelValue: string[]
  dictName: string
  isMultiple?: boolean
  maxCollapseTags?: number
}
const {
  modelValue,
  dictName,
  isMultiple = true,
  maxCollapseTags = 3,
} = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string[]): void
}>()

const defaultProps = {
  label: 'name',
  children: 'children',
}

const dictItems = reactive<DictItemEntity[]>([])
const getDictItemTree = async () => {
  const tree = await reqDictItemTree({ name: dictName })
  dictItems.splice(0, dictItems.length, ...(tree || []))
}
onMounted(() => {
  getDictItemTree()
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
