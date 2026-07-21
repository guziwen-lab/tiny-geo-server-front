<template>
  <el-card>
    <el-form :inline="true" class="form">
      <div class="form-left">
        <el-form-item label="搜索: " class="grow-input">
          <el-input
            v-model="keyword"
            clearable
            placeholder="请输入图斑名 | ID"
          />
        </el-form-item>
        <el-form-item>
          <date-picker
            v-model:startTime="startTime"
            v-model:endTime="endTime"
          />
        </el-form-item>
      </div>
      <div class="form-right">
        <el-form-item>
          <el-button type="primary" @click="getList">搜索</el-button>
          <el-button type="primary" plain @click="resetParam">重置</el-button>
        </el-form-item>
      </div>
    </el-form>
  </el-card>
  <el-card class="list">
    <el-button type="primary" @click="() => {}" v-perms="">添加</el-button>
    <el-button
      type="danger"
      :disabled="selectedRows.length === 0 || isDeleting"
      :loading="isDeleting"
      @click="batchDelete"
      v-perms="'sys:role:delete'"
    >
      批量删除
      <span v-if="selectedRows.length">（{{ selectedRows.length }}）</span>
    </el-button>
    <el-table
      :border="true"
      class="table"
      :data="list"
      show-overflow-tooltip
      @selection-change="onSelectionChange"
      ref="tableRef"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" width="60" type="index" />
      <el-table-column property="name" label="名称" width="150" />
      <el-table-column property="properties" label="properties" />
      <el-table-column property="createdAt" label="创建时间" width="200" />
      <el-table-column label="操作" width="240">
        <template v-slot="{ row }">
          <el-button
            type="primary"
            size="default"
            @click="getInfo(row)"
            icon="Setting"
            v-perms=""
          >
            查看
          </el-button>
          <el-button
            type="danger"
            size="default"
            @click="del(row)"
            icon="Delete"
            v-perms=""
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:current="current" v-model:size="size" :total="total" />
  </el-card>

  <el-dialog
    v-model="mapVisible"
    :close-on-click-modal="false"
    :title="featureInfo.name + ' 地图详情'"
    width="60%"
  >
    <div class="map-wrapper">
      <Map ref="mapRef" :id="featureInfo.id" />
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="mapVisible = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, toRefs, ref, watch, nextTick } from 'vue'
import type { Feature } from '@/api/gis-platform/page/type.ts'
import {
  reqFeatureDelete,
  reqFeaturePage,
} from '@/api/gis-platform/page/index.ts'
import type { PageParams } from '@/api/type.ts'
import usePageState from '@/composables/usePageState.ts'
import { ElMessage, ElMessageBox } from 'element-plus'
import Map from '@/views/gis-platform/page/Map.vue'

const mapVisible = ref(false)
const featureInfo = ref<Feature>({})
const getInfo = async (row: Feature) => {
  mapVisible.value = true
  featureInfo.value = row
}
const mapRef = ref()
watch(mapVisible, async (val) => {
  if (val) {
    await nextTick()
    mapRef.value?.resize()
  }
})

const del = async (row: Feature) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${row.name} 图斑吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqFeatureDelete(row.id as string)
  ElMessage.success('删除成功')

  await getList()
}

const params = usePageState<PageParams>({
  current: 1,
  size: 10,
  keyword: '',
  startTime: undefined,
  endTime: undefined,
})

const { current, size, keyword, startTime, endTime } = toRefs(params)

const resetParam = async () => {
  Object.assign(params, {
    current: 1,
    size: 10,
    keyword: '',
    startTime: undefined,
    endTime: undefined,
  })

  await getList()
}

let total = ref<number>(50)
let list = reactive<Feature[]>([])
const getList = async () => {
  const page = await reqFeaturePage(params)
  list.splice(0, list.length, ...(page.records || []))
  total.value = page.total
  params.current = page.current
  params.size = page.size
}
onMounted(async () => {
  await getList()
})

/**
 * 批量删除
 */
const tableRef = ref<any>(null)
const selectedRows = ref<Feature[]>([])
const isDeleting = ref(false)

const onSelectionChange = (rows: Feature[]) => {
  selectedRows.value = rows || []
}

const batchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的图斑')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 个图斑吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  const ids = selectedRows.value.map((r) => r.id).filter(Boolean) as string[]

  if (!ids.length) {
    ElMessage.error('未发现有效图斑 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqFeatureDelete(ids)

    ElMessage.success('删除成功')
    selectedRows.value = []
    tableRef.value?.clearSelection?.()
    await getList()
  } catch (err) {
    console.error('批量删除失败', err)
    ElMessage.error('删除失败，请重试')
  } finally {
    isDeleting.value = false
  }
}
</script>

<style scoped lang="scss">
@use '@/styles/layout-common' as layout;

.map-wrapper {
  width: 100%;
  height: 70vh;
  max-height: 600px;
}
</style>
