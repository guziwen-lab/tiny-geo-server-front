<template>
  <el-card class="list">
    <!-- 工具栏（添加、批量删除、展开/收起），也可以交给父组件用 slot 自定义 -->
    <div class="toolbar">
      <slot name="toolbar" :selected-rows="selectedRows" />
    </div>

    <el-table
      :border="true"
      class="table"
      :data="data"
      show-overflow-tooltip
      @selection-change="handleSelectionChange"
      @expand-change="(row, expanded) => $emit('expand-change', row, expanded)"
      :expand-row-keys="expandedKeys"
      ref="tableRef"
      row-key="id"
      :tree-props="treeProps"
      :key="tableKey"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" width="60" type="index" align="center" />
      <el-table-column
        property="name"
        label="部门名称"
        width="200"
        align="left"
      />
      <el-table-column
        property="code"
        label="部门编码"
        width="120"
        align="center"
      />
      <el-table-column property="remark" label="备注" align="center" />
      <el-table-column
        property="sortOrder"
        label="排序"
        width="60"
        align="center"
      />
      <el-table-column
        property="isActive"
        label="是否启用"
        width="90"
        align="center"
      >
        <template #default="{ row }">
          <el-switch
            v-model="row.isActive"
            @change="$emit('switch-change', row)"
            :disabled="switchDisabled"
          />
        </template>
      </el-table-column>
      <el-table-column
        property="createdAt"
        label="创建时间"
        width="170"
        align="center"
      />

      <el-table-column
        v-if="showActions !== false"
        label="操作"
        width="240"
        align="center"
      >
        <template #default="{ row }">
          <!-- 让父组件决定按钮长啥样 -->
          <slot name="actions" :row="row" />
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup lang="ts">
import type { DepartmentEntity } from '@/api/acl/department/type'
import { ref, watch, nextTick } from 'vue'

const props = defineProps<{
  data: DepartmentEntity[]
  expandedKeys: string[]
  tableKey: number
  switchDisabled?: boolean
  showActions?: boolean
  selectedRowsProp?: DepartmentEntity[] | string[]
}>()

/* 增加一个标志，表示当前是“内部（由父触发）同步”，在此期间不要向父 emit */
const suppressEmit = ref(false)

watch(
  () => props.tableKey,
  async () => {
    // table 的 key 变了，说明表格内部被重建了
    suppressEmit.value = true
    // 等 el-table 元素重新挂载并且 tableRef 更新
    await nextTick()
    // 再次回显选中
    initSelectedRows()

    console.log(tableRef.value.store)
    // 等内部 selection-change 完成后再允许 emit
    await nextTick()
    suppressEmit.value = false
  },
)

// 当表格数据切换（比如打开不同用户）时，先清空选中，再尝试回显
watch(
  () => props.data,
  () => {
    suppressEmit.value = true
    clearSelection()
    selectedRows.value = []
    nextTick(() => {
      initSelectedRows()
      suppressEmit.value = false
    })
  },
  { deep: true },
)

const initSelectedRows = () => {
  if (props.selectedRowsProp && props.selectedRowsProp.length > 0) {
    nextTick(() => {
      ;(props.selectedRowsProp as any[]).forEach((row) => {
        tableRef.value.store.toggleRowSelection(row, true)
      })
    })
  }
}

const treeProps = {
  label: 'name',
  children: 'children',
  checkStrictly: true,
}

const emit = defineEmits<{
  (e: 'update:selected-rows', rows: DepartmentEntity[]): void
  (e: 'expand-change', row: any, expanded: boolean): void
  (e: 'switch-change', row: DepartmentEntity): void
}>()

const selectedRows = ref<DepartmentEntity[]>([])
const tableRef = ref()

const handleSelectionChange = (rows: DepartmentEntity[]) => {
  selectedRows.value = rows || []
  if (!suppressEmit.value) {
    emit('update:selected-rows', selectedRows.value)
  }
}

const clearSelection = () => {
  tableRef.value?.clearSelection?.()
}

defineExpose({
  tableRef,
  clearSelection,
})
</script>

<style scoped lang="scss">
.list {
  margin-top: 10px;

  .table {
    margin-top: 10px;

    :deep(.el-table__header th) {
      text-align: center;
    }

    :deep(.el-table__header th),
    :deep(.el-table__body td) {
      height: 55px;
    }
  }
}

.toolbar {
  display: flex;
  gap: 8px;
}
</style>
