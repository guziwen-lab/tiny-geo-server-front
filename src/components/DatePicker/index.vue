<template>
  <el-form-item>
    <el-date-picker
      v-model="innerValue"
      type="daterange"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      :shortcuts="computedShortcuts"
      size="default"
      value-format="YYYY-MM-DD HH:mm:ss"
    />
  </el-form-item>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'

const props = withDefaults(
  defineProps<{
    startTime?: string | null
    endTime?: string | null
    needShortcuts?: boolean
  }>(),
  {
    startTime: null,
    endTime: null,
    needShortcuts: true,
  },
)

const emit = defineEmits<{
  (e: 'update:startTime', val: string | null): void
  (e: 'update:endTime', val: string | null): void
}>()

const innerValue = computed<string[] | null>({
  get(): string[] | null {
    if (props.startTime && props.endTime) {
      return [props.startTime, props.endTime]
    }
    return null
  },
  set(val: string[] | null) {
    if (val && val.length === 2) {
      // 校验并标准化一下（可选）
      const s = dayjs(val[0]).format('YYYY-MM-DD HH:mm:ss')
      const e = dayjs(val[1]).format('YYYY-MM-DD HH:mm:ss')
      emit('update:startTime', s)
      emit('update:endTime', e)
    } else {
      emit('update:startTime', null)
      emit('update:endTime', null)
    }
  },
})

// 快捷选项类型
type ShortcutItem = { text: string; value: () => [Date, Date] }

const shortcuts: ShortcutItem[] = [
  {
    text: '最近一周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
      return [start, end]
    },
  },
]

const computedShortcuts = computed(() =>
  props.needShortcuts ? shortcuts : undefined,
)
</script>

<style scoped lang="scss"></style>
