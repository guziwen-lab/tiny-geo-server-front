<template>
  <DeptSearch
    :params="params"
    @update:params="(v) => Object.assign(params, v)"
    @search="filterLocal"
    @reset="resetParam"
  />

  <DeptTable
    :data="list"
    :expanded-keys="expandedKeys"
    :table-key="tableKey"
    @expand-change="onExpandChange"
    @switch-change="handleSwitchChange"
    @update:selected-rows="(rows) => (selectedRows = rows)"
    :switch-disabled="false"
    :showActions="true"
    ref="deptTableRef"
    :selectedRowsProp="selectedRows"
  >
    <template #toolbar="{ selectedRows }">
      <el-button type="primary" @click="save" v-perms="'sys:dept:save'">
        添加
      </el-button>
      <el-button
        type="danger"
        :disabled="selectedRows.length === 0 || isDeleting"
        :loading="isDeleting"
        @click="batchDelete"
        v-perms="'sys:dept:delete'"
      >
        批量删除
        <span v-if="selectedRows.length">（{{ selectedRows.length }}）</span>
      </el-button>
      <el-button type="primary" @click="toggleExpand">
        {{ expandAllBtn ? '收起' : '展开' }}
      </el-button>
    </template>

    <template #actions="{ row }">
      <el-button
        type="primary"
        size="default"
        @click="update(row)"
        icon="Setting"
        v-perms="'sys:dept:update'"
      >
        编辑
      </el-button>
      <el-button
        type="danger"
        size="default"
        @click="del(row)"
        icon="Delete"
        v-perms="'sys:dept:delete'"
      >
        删除
      </el-button>
    </template>
  </DeptTable>

  <el-drawer
    v-model="drawer"
    :close-on-click-modal="false"
    resizable
    size="60%"
  >
    <template #header>
      <h4>{{ drawerTitle }}</h4>
    </template>
    <template #default>
      <el-form
        :model="saveParam"
        :rules="rules"
        ref="formRef"
        label-position="top"
      >
        <el-form-item label="上级部门: " prop="parentId">
          <div class="parent-selector">
            <el-tree-select
              v-model="parentId"
              :props="props"
              :data="list"
              node-key="id"
              @current-change="handleParentChange($event)"
              :check-strictly="true"
            />
            <el-button type="primary" @click="handleParentChange(null)">
              取消选择
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="部门名称: " prop="name">
          <el-input v-model.trim="name" placeholder="请输入字典名称" />
        </el-form-item>
        <el-form-item label="部门编码: " prop="code">
          <el-input v-model.trim="code" placeholder="请输入部门编码" />
        </el-form-item>
        <el-form-item label="部门层级: " prop="depth">
          <el-input v-model.number="depth" disabled />
        </el-form-item>
        <el-form-item label="排序: " prop="sortOrder">
          <el-input v-model.number="sortOrder" placeholder="请输入排序" />
        </el-form-item>
        <el-form-item label="是否启用: " prop="isActive">
          <el-switch v-model="isActive" />
        </el-form-item>
        <el-form-item label="备注: " prop="remark">
          <el-input v-model.trim="remark" placeholder="请输入备注" />
        </el-form-item>
        <el-form-item label="扩展字段: " prop="metadata">
          <el-button type="primary" @click="openMetadataEditor">
            编辑扩展字段(JSON)
          </el-button>
        </el-form-item>
      </el-form>
    </template>
    <template #footer>
      <div style="flex: auto">
        <el-button @click="drawer = false">取消</el-button>
        <el-button type="primary" @click="toSave(formRef as FormInstance)">
          确定
        </el-button>
      </div>
    </template>
  </el-drawer>

  <el-dialog
    v-model="metadataDialogVisible"
    title="编辑扩展字段(JSON)"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-input
      v-model="metadataText"
      type="textarea"
      :rows="14"
      placeholder='例如：{ "key": "value" }'
    />

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="metadataDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleMetadataConfirm">
          确 定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import DeptTable from './DeptTable.vue'
import DeptSearch from './DeptSearch.vue'
import usePageState from '@/composables/usePageState.ts'
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
} from 'vue'
import type { FormRules, FormInstance } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import type {
  DepartmentEntity,
  DeptPageParams,
} from '@/api/acl/department/type.ts'
import {
  reqDeptDelete,
  reqDeptInfo,
  reqDeptSave,
  reqDeptTree,
  reqDeptUpdate,
} from '@/api/acl/department'
import dayjs from 'dayjs'

const tableKey = ref(0)
const expandAllBtn = computed(() => {
  const a = new Set(collectCanExpandKeys.value)
  const b = new Set(expandedKeys)
  for (const k of a) if (!b.has(k)) return false
  return true
})
const toggleExpand = async () => {
  if (expandAllBtn.value) {
    defaultExpand()
  } else {
    expandedKeys.splice(
      0,
      expandedKeys.length,
      ...(collectCanExpandKeys.value || []),
    )
    tableKey.value++
  }
}
// 递归提取所有有子节点的id
let collectCanExpandKeys = computed(() => {
  const ids: string[] = []
  const dfs = (arr: DepartmentEntity[]) => {
    for (const it of arr) {
      if (it.id != null && Array.isArray(it.children) && it.children.length > 0)
        ids.push(it.id)
      if (Array.isArray(it.children) && it.children.length) dfs(it.children)
    }
  }
  dfs(list)
  return ids
})
const expandedKeys = reactive<string[]>([])
const addExpandedKeys = (key: string) => {
  if (!expandedKeys.includes(key)) expandedKeys.push(key)
}
const removeExpandedKeys = (key: string) => {
  const idx = expandedKeys.indexOf(key)
  if (idx >= 0) expandedKeys.splice(idx, 1)
}
const defaultExpand = () => {
  expandedKeys.splice(0, expandedKeys.length)
  tableKey.value++
}
const onExpandChange = (row: any, expanded: boolean) => {
  if (expanded) {
    addExpandedKeys(row.id)
  } else {
    removeExpandedKeys(row.id)
  }
}

/**
 * 分页参数
 */
const params = usePageState<DeptPageParams>({
  keyword: '',
  isActive: undefined,
  startTime: undefined,
  endTime: undefined,
})
const resetParam = async () => {
  Object.assign(params, {
    keyword: '',
    isActive: undefined,
    startTime: undefined,
    endTime: undefined,
  })

  expandedKeys.splice(0, expandedKeys.length)
  tableKey.value++
  await getPage()
}

/**
 * 查询
 */
let list = reactive<DepartmentEntity[]>([])
const allList = ref<DepartmentEntity[]>([]) // 完整未过滤的数据备份
const getPage = async () => {
  const data = await reqDeptTree()
  allList.value = JSON.parse(JSON.stringify(data || []))
  list.splice(0, list.length, ...(data || []))
}
onMounted(async () => {
  await getPage()
})

// 按关键字在本地过滤树
const filterLocal = async () => {
  const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
  const hasKeyword = !!keyword
  const hasStart = !!params.startTime
  const hasEnd = !!params.endTime
  const hasTimeFilter = hasStart || hasEnd
  const hasIsActive = params.isActive != null

  if (!hasKeyword && !hasTimeFilter && !hasIsActive) {
    list.splice(0, list.length, ...JSON.parse(JSON.stringify(allList.value)))
    return
  }

  const parseDate = (s?: string | null) => {
    if (!s) return null
    const base = s.length === 10 ? `${s} 00:00:00` : s
    const d = dayjs(base, 'YYYY-MM-DD HH:mm:ss', true)
    return d.isValid() ? d : null
  }

  const startD = parseDate(params.startTime)
  let endD = parseDate(params.endTime)
  // 若 endTime 仅为日期字符串，则扩展为当日末尾
  if (endD && params.endTime && params.endTime.length === 10) {
    endD = endD.endOf('day')
  }

  const res: Set<DepartmentEntity> = new Set<DepartmentEntity>()
  expandedKeys.splice(0, expandedKeys.length)
  const matchAndFilter = (
    nodes: DepartmentEntity[],
    parentChain: DepartmentEntity[] = [],
  ) => {
    for (const node of nodes) {
      const nodeId = node.id ?? ''
      const nodeName = (node.name ?? '').toString().toLowerCase()
      const nodeCode = (node.code ?? '').toString().toLowerCase()
      const idMatch = nodeId == keyword
      const nameMatch = nodeName.includes(keyword as string)
      const codeMatch = nodeCode.includes(keyword as string)
      const isActiveMatch =
        params.isActive === undefined || node.isActive === params.isActive

      let timeMatch = false
      if (hasTimeFilter && node.createdAt) {
        const ct = dayjs(node.createdAt, 'YYYY-MM-DD HH:mm:ss', true)
        if (ct.isValid()) {
          const afterStart = !startD || ct.isAfter(startD) || ct.isSame(startD)
          const beforeEnd = !endD || ct.isBefore(endD) || ct.isSame(endD)
          timeMatch = afterStart && beforeEnd
        }
      }
      if (!hasTimeFilter) {
        timeMatch = true
      }

      if (hasChildren(node)) {
        matchAndFilter(
          node.children as DepartmentEntity[],
          parentChain.concat(node),
        )
      }

      if ((idMatch || nameMatch || codeMatch) && timeMatch && isActiveMatch) {
        if (parentChain.length > 0) {
          res.add(parentChain[0] as DepartmentEntity)
          parentChain.forEach((i) => {
            addExpandedKeys(i.id as string)
          })
        } else {
          res.add(node)
        }
      }
    }
  }

  matchAndFilter(allList.value)
  list.splice(0, list.length, ...(res || []))
}

const hasChildren = (node: DepartmentEntity) => {
  return Array.isArray(node.children) && node.children.length > 0
}

/**
 * 下拉框
 */
const props = {
  label: 'name',
  children: 'children',
}
let all = reactive<DepartmentEntity[]>([])
const handleParentChange = (node: any) => {
  if (node) {
    saveParam.depth = node.depth + 1
  } else {
    saveParam.depth = 0
    saveParam.parentId = undefined
  }
}

/**
 * 保存
 */
const drawer = ref<boolean>(false)
const drawerTitle = ref<string>('')
const save = async () => {
  drawer.value = true
  drawerTitle.value = '添加部门'
  resetSaveParam()
}
watch(
  () => drawer.value,
  async (val) => {
    if (val) {
      let data = await reqDeptTree()
      all.splice(0, all.length, ...(data || []))
    }
  },
)

const toSave = async (form: FormInstance) => {
  if (!form) return
  await form.validate()

  if (saveParam.id) {
    await reqDeptUpdate(saveParam)
    ElMessage.success('修改成功')
  } else {
    await reqDeptSave(saveParam)
    ElMessage.success('保存成功')
  }
  drawer.value = false

  let parentId = saveParam.parentId as string
  if (saveParam.parentId) addExpandedKeys(parentId)
  let parentChain = findChian(parentId)
  parentChain.forEach((i) => {
    addExpandedKeys(i.id as string)
  })

  await getPage()
}

const findChian = (id: string): DepartmentEntity[] => {
  const chain: DepartmentEntity[] = []

  const doFindChain = (
    targetId: string,
    nodes: DepartmentEntity[],
  ): boolean => {
    for (const node of nodes) {
      chain.push(node)

      if (node.id === targetId) {
        return true
      }

      if (hasChildren(node)) {
        const found = doFindChain(targetId, node.children as DepartmentEntity[])
        if (found) {
          return true
        }
      }

      chain.pop()
    }

    return false
  }

  doFindChain(id, list)

  return chain
}

/**
 * 保存/修改的参数对象
 */
const metadataDialogVisible = ref(false)
const metadataText = ref('')
const openMetadataEditor = () => {
  metadataText.value = JSON.stringify(saveParam.metadata ?? {}, null, 2)
  metadataDialogVisible.value = true
}
const handleMetadataConfirm = () => {
  try {
    saveParam.metadata = metadataText.value.trim()
      ? JSON.parse(metadataText.value)
      : {}
    metadataDialogVisible.value = false
  } catch {
    ElMessage.error('JSON 格式错误，请检查后再保存')
  }
}
const formRef = ref<FormInstance>()
let saveParam = reactive<DepartmentEntity>({
  id: undefined,
  parentId: undefined,
  name: '',
  code: '',
  depth: 0,
  sortOrder: 0,
  isActive: true,
  metadata: {},
  remark: '',
})
const { parentId, name, code, depth, sortOrder, isActive, remark } =
  toRefs(saveParam)
const resetSaveParam = () => {
  Object.assign(saveParam, {
    id: undefined,
    parentId: undefined,
    name: '',
    code: '',
    depth: 0,
    sortOrder: 0,
    isActive: true,
    metadata: {},
    remark: '',
  })
  nextTick(() => {
    formRef.value?.resetFields?.()
  })
}

/**
 * 更新
 */
const update = async (row: DepartmentEntity) => {
  drawer.value = true
  drawerTitle.value = '编辑部门'
  nextTick(() => {
    formRef.value?.resetFields?.()
  })

  let info = await reqDeptInfo(row.id as string)
  Object.assign(saveParam, {
    ...info,
  })
}
const handleSwitchChange = async (row: any) => {
  try {
    // 发起请求更新状态
    await reqDeptUpdate({ id: row.id, isActive: row.isActive })
    await getPage()
    ElMessage.success('状态更新成功')
  } catch {
    ElMessage.error('更新失败')
  }
}

/**
 * 新增/修改的参数的表单校验
 */
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入部门名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入部门编码', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' },
  ],
})

/**
 * 删除
 */
const del = async (row: DepartmentEntity) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${row.name} 部门吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqDeptDelete(row.id as string)
  ElMessage.success('删除成功')

  await getPage()
}

/**
 * 批量删除
 */
const deptTableRef = ref<InstanceType<typeof DeptTable> | null>(null)
const selectedRows = ref<DepartmentEntity[]>([])
const isDeleting = ref(false)

const batchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的部门')
    return
  }

  // 弹确认框
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 个部门吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  // 收集 id
  const ids = selectedRows.value.map((r) => r.id).filter(Boolean) as string[]

  if (!ids.length) {
    ElMessage.error('未发现有效字典 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqDeptDelete(ids)

    ElMessage.success('删除成功')
    selectedRows.value = []
    deptTableRef.value?.clearSelection?.()
    await getPage()
  } catch (err) {
    console.error('批量删除失败', err)
    ElMessage.error('批量删除失败，请重试')
  } finally {
    isDeleting.value = false
  }
}
</script>

<style scoped lang="scss">
@use '@/styles/layout-form';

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

.parent-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}
</style>
