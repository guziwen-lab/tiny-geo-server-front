<template>
  <SearchCard>
    <template #left>
      <el-form-item label="搜索: " class="grow-input">
        <el-input
          v-model="keyword"
          clearable
          placeholder="请输入部门名称 | 部门编码 | 部门ID"
        />
      </el-form-item>

      <el-form-item>
        <date-picker v-model:startTime="startTime" v-model:endTime="endTime" />
      </el-form-item>

      <el-form-item label="启用状态" v-if="!switchDisabled">
        <el-select
          v-model="isActive"
          placeholder="全部"
          clearable
          style="width: 140px"
        >
          <el-option label="启用" :value="true" />
          <el-option label="停用" :value="false" />
        </el-select>
      </el-form-item>
    </template>

    <template #right>
      <el-button type="primary" @click="onSearch">搜索</el-button>
      <el-button type="primary" plain @click="onReset">重置</el-button>
    </template>
  </SearchCard>
</template>

<script setup lang="ts">
import { reactive, watch, toRefs } from 'vue'

const props = defineProps<{ params: any; switchDisabled?: boolean }>()
const emit = defineEmits<{
  (e: 'update:params', value: any): void
  (e: 'search'): void
  (e: 'reset'): void
}>()

// 在组件内部维护一份本地副本，避免直接修改父组件的对象引用
const localParams = reactive({
  keyword: props.params?.keyword ?? '',
  startTime: props.params?.startTime ?? undefined,
  endTime: props.params?.endTime ?? undefined,
  isActive: props.params?.isActive ?? undefined,
})
const { keyword, startTime, endTime, isActive } = toRefs(localParams)

watch(
  () => props.params,
  (v) => {
    if (!v) return
    localParams.keyword = v.keyword ?? ''
    localParams.startTime = v.startTime ?? undefined
    localParams.endTime = v.endTime ?? undefined
    localParams.isActive = v.isActive ?? undefined
  },
  { deep: true, immediate: true },
)

const onSearch = () => {
  // 先把本地值同步回父级 params，再触发搜索事件
  emit('update:params', { ...localParams })
  emit('search')
}

const onReset = () => {
  localParams.keyword = ''
  localParams.startTime = undefined
  localParams.endTime = undefined
  localParams.isActive = undefined
  emit('update:params', { ...localParams })
  emit('reset')
}
</script>

<style scoped lang="scss">
@use '@/styles/layout-form';
</style>
