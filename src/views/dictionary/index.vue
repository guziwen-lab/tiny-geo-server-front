<template>
  <el-card>
    <el-form :inline="true" class="form">
      <div class="form-left">
        <el-form-item label="搜索: " class="grow-input">
          <el-input
            v-model="keyword"
            clearable
            placeholder="请输入 字典名称 | 字典项名称 | 字典ID"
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
          <el-button type="primary" @click="getPage">搜索</el-button>
          <el-button type="primary" plain @click="resetParam">重置</el-button>
        </el-form-item>
      </div>
    </el-form>
  </el-card>

  <el-card class="list">
    <el-button type="primary" @click="save" v-perms="'sys:dict:save'">
      添加
    </el-button>
    <el-button
      type="danger"
      :disabled="selectedRows.length === 0 || isDeleting"
      :loading="isDeleting"
      @click="batchDelete"
      v-perms="'sys:dict:delete'"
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
      <el-table-column property="name" label="字典名称" width="120" />
      <el-table-column property="description" label="字典描述" />
      <el-table-column property="createTime" label="创建时间" width="170" />
      <el-table-column property="updateTime" label="更新时间" width="170" />
      <el-table-column label="操作" width="360">
        <template v-slot="{ row }">
          <el-button
            type="primary"
            size="default"
            @click="setItem(row)"
            icon="Notebook"
            v-perms="'sys:dict:update'"
          >
            字典项配置
          </el-button>
          <el-button
            type="primary"
            size="default"
            @click="update(row)"
            icon="Setting"
            v-perms="'sys:dict:update'"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            size="default"
            @click="del(row)"
            icon="Delete"
            v-perms="'sys:dict:delete'"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:current="current" v-model:size="size" :total="total" />
  </el-card>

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
        <el-form-item label="字典名称: " prop="name">
          <el-input v-model.trim="name" placeholder="请输入字典名称" />
        </el-form-item>
        <el-form-item label="字典描述: " prop="description">
          <el-input v-model.trim="description" placeholder="请输入字典描述" />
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

  <el-drawer
    v-model="itemDrawer"
    :close-on-click-modal="false"
    resizable
    size="60%"
  >
    <template #header>
      <h4>配置字典项</h4>
    </template>
    <template #default>
      <el-button type="primary" @click="saveItem()">添加</el-button>
      <el-button
        type="danger"
        :disabled="selectedItems.length === 0 || isItemDeleting"
        :loading="isItemDeleting"
        @click="batchDeleteItem"
      >
        批量删除
        <span v-if="selectedItems.length">（{{ selectedItems.length }}）</span>
      </el-button>
      <el-button type="primary" @click="toggleExpand">
        {{ expandAllBtn ? '收起' : '展开' }}
      </el-button>
      <el-tree
        class="tree"
        ref="treeRef"
        :data="dictItems"
        show-checkbox
        node-key="dictItemId"
        :props="defaultProps"
        @check="onTreeCheck"
        :key="treeKey"
        :default-expanded-keys="expandedKeys"
        :check-strictly="true"
        @node-expand="onNodeExpand"
        @node-collapse="onNodeCollapse"
      >
        <template #default="{ node, data }">
          <div class="custom-tree-node">
            <div class="node-left">
              <span class="node-label">{{ node.label }}</span>
              <span class="node-type">
                {{ data.code }}
              </span>
            </div>
            <div class="node-actions">
              <span class="node-type">排序: {{ data.sort }}</span>
              <el-button type="primary" link @click.stop="updateItem(data)">
                修改
              </el-button>
              <el-button type="primary" link @click.stop="saveItem(data)">
                添加
              </el-button>
              <el-button
                type="danger"
                link
                @click.stop="deleteItem(node, data)"
              >
                删除
              </el-button>
            </div>
          </div>
        </template>
      </el-tree>
    </template>
  </el-drawer>

  <el-drawer
    v-model="saveItemDrawer"
    :close-on-click-modal="false"
    :append-to-body="true"
    resizable
    size="40%"
  >
    <template #header>
      <h4>{{ saveItemDrawerTitle }}</h4>
    </template>
    <template #default>
      <el-form
        :model="saveItemParam"
        label-position="top"
        ref="saveItemFromRef"
        :rules="itemRules"
      >
        <el-form-item label="上级字典项: " prop="parentId">
          <div class="parent-selector">
            <el-tree-select
              :render-after-expand="false"
              default-expand-all
              v-model="saveItemParam.parentId"
              :data="dictItems"
              node-key="dictItemId"
              :props="defaultProps"
              :check-strictly="true"
              @current-change="handleParentChange($event)"
            />
            <el-button type="primary" @click="handleParentChange(null)">
              取消选择
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="字典项名称: " prop="name">
          <el-input
            v-model.trim="saveItemParam.name"
            placeholder="请输入字典项名称"
          />
        </el-form-item>
        <el-form-item label="字典项编码: " prop="code">
          <el-input
            v-model.trim="saveItemParam.code"
            placeholder="请输入字典项编码"
          />
        </el-form-item>
        <el-form-item label="排序: " prop="sort">
          <el-input
            v-model.trim="saveItemParam.sort"
            placeholder="请输入排序"
          />
        </el-form-item>
        <el-form-item label="创建时间: " prop="createTime">
          <el-input v-model.trim="saveItemParam.createTime" disabled />
        </el-form-item>
        <el-form-item label="更新时间: " prop="updateTime">
          <el-input v-model.trim="saveItemParam.updateTime" disabled />
        </el-form-item>
      </el-form>
    </template>
    <template #footer>
      <div style="flex: auto">
        <el-button @click="saveItemDrawer = false">取消</el-button>
        <el-button
          type="primary"
          @click="toSaveItem(saveItemFromRef as FormInstance)"
        >
          确定
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import usePageState from '@/composables/usePageState.ts'
import type { PageParams } from '@/api/type.ts'
import {
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
  nextTick,
  computed,
} from 'vue'
import {
  reqDictDelete,
  reqDictInfo,
  reqDictItemDelete,
  reqDictItemInfo,
  reqDictItemSave,
  reqDictItemTree,
  reqDictItemUpdate,
  reqDictPage,
  reqDictSave,
  reqDictUpdate,
} from '@/api/dictionary'
import type { DictEntity, DictItemEntity } from '@/api/dictionary/type.ts'
import {
  ElMessage,
  ElMessageBox,
  type ElTree,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import {
  collapseAll,
  expand,
  expandAll,
  expandKeys,
} from '@/utils/el-tree-utils.ts'

/**
 * 保存/修改的参数对象
 */
const formRef = ref<FormInstance>()
let saveParam = reactive<DictEntity>({
  dictId: undefined,
  name: '',
  description: '',
})
const { name, description } = toRefs(saveParam)
const resetSaveParam = () => {
  Object.assign(saveParam, {
    dictId: undefined,
    name: '',
    description: '',
  })
  nextTick(() => {
    formRef.value?.resetFields?.()
  })
}

/**
 * 新增/修改的参数的表单校验
 */
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入字典名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' },
  ],
})

/**
 * 保存
 */
const drawer = ref<boolean>(false)
const drawerTitle = ref<string>('')
const save = () => {
  drawer.value = true
  drawerTitle.value = '添加字典'
  resetSaveParam()
}

const toSave = async (form: FormInstance) => {
  if (!form) return
  await form.validate()

  if (saveParam.dictId) {
    await reqDictUpdate(saveParam)
    ElMessage.success('修改成功')
  } else {
    await reqDictSave(saveParam)
    params.current = 1
    ElMessage.success('保存成功')
  }
  drawer.value = false
  await getPage()
}

/**
 * 更新
 */
const update = async (row: DictEntity) => {
  drawer.value = true
  drawerTitle.value = '编辑字典'
  nextTick(() => {
    formRef.value?.resetFields?.()
  })

  let info = await reqDictInfo(row.dictId as string)
  Object.assign(saveParam, {
    ...info,
  })
}

/**
 * 删除
 */
const del = async (row: DictEntity) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${row.name} 字典吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqDictDelete(row.dictId as string)
  ElMessage.success('删除成功')

  await getPage()
}

/**
 * 批量删除
 */
const tableRef = ref<any>(null)
const selectedRows = ref<DictEntity[]>([])
const isDeleting = ref(false)

const onSelectionChange = (rows: DictEntity[]) => {
  selectedRows.value = rows || []
}

const batchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的字典')
    return
  }

  // 弹确认框
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 个字典吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  // 收集 id
  const ids = selectedRows.value
    .map((r) => r.dictId)
    .filter(Boolean) as string[]

  if (!ids.length) {
    ElMessage.error('未发现有效字典 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqDictDelete(ids)

    ElMessage.success('删除成功')
    selectedRows.value = []
    tableRef.value?.clearSelection?.()
    await getPage()
  } catch (err) {
    console.error('批量删除失败', err)
    ElMessage.error('删除失败，请重试')
  } finally {
    isDeleting.value = false
  }
}

/**
 * 分页参数
 */
const params = usePageState<PageParams>({
  current: 1,
  size: 10,
  keyword: '',
  startTime: undefined,
  endTime: undefined,
})
const resetParam = async () => {
  Object.assign(params, {
    current: 1,
    size: 10,
    keyword: '',
    startTime: null,
    endTime: null,
  })

  await getPage()
}
const { current, size, keyword, startTime, endTime } = toRefs(params)

/**
 * 分页查询
 */
let list = reactive<DictEntity[]>([])
let total = ref<number>(50)
const getPage = async () => {
  const page = await reqDictPage(params)
  list.splice(0, list.length, ...(page.records || []))
  total.value = page.total
  params.current = page.current
  params.size = page.size
}
onMounted(async () => {
  await getPage()
})
watch([() => params.current, () => params.size], () => {
  void getPage()
})

/**
 * 配置字典项
 */
const dictItems = reactive<DictItemEntity[]>([])
const itemDrawer = ref<boolean>(false)
let dictId = ''
const setItem = async (row: DictEntity) => {
  itemDrawer.value = true
  dictId = row.dictId as string
  expandedKeys.splice(0, expandedKeys.length)
  selectedItems.value = []
  await getDictItemTree()
}
const getDictItemTree = async () => {
  let tree = await reqDictItemTree({ dictId })
  dictItems.splice(0, dictItems.length, ...(tree || []))
  expandKeys(expandedKeys, treeRef.value as InstanceType<typeof ElTree>)
}
const treeKey = ref(0)
const expandedKeys = reactive<string[]>([])
const addExpandedKeys = (key: string) => {
  if (!expandedKeys.includes(key)) expandedKeys.push(key)
}
const removeExpandedKeys = (key: string) => {
  const idx = expandedKeys.indexOf(key)
  if (idx >= 0) expandedKeys.splice(idx, 1)
}
const allCanExpandKeys = computed(() => {
  const ids: string[] = []
  const dfs = (arr: DictItemEntity[]) => {
    for (const it of arr) {
      if (
        it.dictItemId != null &&
        Array.isArray(it.children) &&
        it.children.length > 0
      )
        ids.push(it.dictItemId)
      if (Array.isArray(it.children) && it.children.length > 0) dfs(it.children)
    }
  }
  dfs(dictItems)
  return ids
})
const treeRef = ref<InstanceType<typeof ElTree>>()
const toggleExpand = async () => {
  if (expandAllBtn.value) {
    defaultExpanded()
  } else {
    expandedKeys.splice(
      0,
      expandedKeys.length,
      ...(allCanExpandKeys.value || []),
    )
    expandAll(treeRef.value as InstanceType<typeof ElTree>)
  }
}
const expandAllBtn = computed(() => {
  const a = new Set(allCanExpandKeys.value)
  const b = new Set(expandedKeys)
  for (const k of a) if (!b.has(k)) return false
  return true
})
const defaultExpanded = () => {
  expandedKeys.splice(0, expandedKeys.length)
  collapseAll(treeRef.value as InstanceType<typeof ElTree>)
}

const defaultProps = {
  label: 'name',
  children: 'children',
}
const onNodeExpand = (data: DictItemEntity) => {
  addExpandedKeys(data.dictItemId as string)
}
const onNodeCollapse = (data: DictItemEntity) => {
  removeExpandedKeys(data.dictItemId as string)
}

/**
 * 保存/更新字典项
 */
const saveItemFromRef = ref<FormInstance | null>(null)
const saveItemDrawer = ref<boolean>(false)
const saveItemDrawerTitle = ref<string>('')
let saveItemParam = reactive<DictItemEntity>({
  dictItemId: undefined,
  dictId: dictId,
  parentId: undefined,
  name: '',
  code: '',
  sort: 0,
  createTime: '',
  updateTime: '',
})
const resetSaveItemParam = () => {
  Object.assign(saveItemParam, {
    dictItemId: undefined,
    dictId: dictId,
    parentId: undefined,
    name: '',
    code: '',
    sort: 0,
    children: [],
  })
  nextTick(() => {
    saveItemFromRef.value?.resetFields?.()
  })
}
const handleParentChange = (node: any) => {
  if (!node) {
    saveItemParam.parentId = undefined
  }
}
const saveItem = (parent?: DictItemEntity) => {
  saveItemDrawer.value = true
  saveItemDrawerTitle.value = '添加字典项'
  resetSaveItemParam()

  if (parent)
    nextTick(() => {
      saveItemParam.parentId = parent.dictItemId
    })
}
const updateItem = async (row: DictItemEntity) => {
  saveItemDrawer.value = true
  saveItemDrawerTitle.value = '修改字典项'

  let itemEntity = await reqDictItemInfo(row.dictItemId as string)
  Object.assign(saveItemParam, {
    ...itemEntity,
  })
}
const itemRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入字典项名', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入字典项编码', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' },
  ],
  parentId: [
    {
      validator: (_rule: any, value: string) => {
        if (!value && !saveItemParam.dictItemId) return true
        return value !== saveItemParam.dictItemId
      },
      message: '上级字典项不能为自己',
      trigger: 'blur',
    },
  ],
})
const toSaveItem = async (form: FormInstance) => {
  if (!form) return
  await form.validate()

  if (saveItemParam.dictItemId) {
    await reqDictItemUpdate(saveItemParam)
    ElMessage.success('修改成功')
  } else {
    await reqDictItemSave(saveItemParam)
    ElMessage.success('保存成功')
  }
  saveItemDrawer.value = false
  await getDictItemTree()

  // 自动展开父级
  let parentId = saveItemParam.parentId
  if (parentId) {
    addExpandedKeys(parentId)
    expand(parentId, treeRef.value as InstanceType<typeof ElTree>)
  }
}

/**
 * 删除字典项
 * @param _node
 * @param data
 */
const deleteItem = async (_node: any, data: DictItemEntity) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${data.name} 字典项吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqDictItemDelete(data.dictItemId as string)
  ElMessage.success('删除成功')

  if (data.parentId) {
    removeExpandedKeys(data.parentId as string)
  }

  await getDictItemTree()
}

/**
 * 批量删除字典项
 */
let selectedItems = ref<string[]>([])
const isItemDeleting = ref(false)
const onTreeCheck = (
  _checkedNodes: any,
  { checkedKeys }: { checkedKeys: string[] },
) => {
  selectedItems.value = checkedKeys
}
const batchDeleteItem = async () => {
  if (!selectedItems.value.length) {
    ElMessage.warning('请先选择要删除的字典项')
    return
  }

  // 弹确认框
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedItems.value.length} 个字典项吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  if (!selectedItems.value.length) {
    ElMessage.error('未发现有效字典项 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqDictItemDelete(selectedItems.value)

    ElMessage.success('删除成功')
    selectedItems.value = []
    await getDictItemTree()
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

.tree {
  margin-top: 10px;
  max-width: 1000px;

  .custom-tree-node {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    font-size: 14px;

    .node-left {
      display: flex;
      align-items: center; /* 保证 label 与 type 垂直居中 */
      gap: 12px; /* label 与 type 的水平间距 */
      min-width: 0; /* 防止长文本溢出导致布局错乱 */

      .node-label {
        /* 防止超长文本撑开布局，省略显示 */
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
    }

    .node-actions {
      display: flex;
      align-items: center; /* 按钮垂直居中 */
      gap: 10px;

      .el-button + .el-button {
        margin: 0;
      }
    }

    .node-type {
      display: inline-flex;
      align-items: center;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
      color: #606266;
      background: rgba(0, 0, 0, 0.03); /* 可选：加个浅背景区分 */
      height: 20px; /* 固定高度有助于垂直居中 */
      line-height: 20px;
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
