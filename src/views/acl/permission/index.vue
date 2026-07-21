<template>
  <el-card>
    <el-form :inline="true" class="form">
      <div class="form-left">
        <el-form-item label="搜索: " class="grow-input">
          <el-input
            v-model="keyword"
            clearable
            placeholder="请输入权限名 | ID"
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
          <el-button type="primary" @click="filterLocal()">搜索</el-button>
          <el-button type="primary" plain @click="resetParam">重置</el-button>
        </el-form-item>
      </div>
    </el-form>
  </el-card>
  <el-card class="list">
    <el-button type="primary" @click="save()">添加</el-button>
    <el-button
      type="danger"
      :disabled="selectedRows.length === 0 || isDeleting"
      :loading="isDeleting"
      @click="batchDelete"
    >
      批量删除
      <span v-if="selectedRows.length">（{{ selectedRows.length }}）</span>
    </el-button>
    <el-button type="primary" @click="toggleExpand">
      {{ expandAllBtn ? '收起' : '展开' }}
    </el-button>
    <el-tree
      style="max-width: 3000px"
      @node-drop="onNodeDrop"
      :data="menus"
      draggable
      show-checkbox
      node-key="permissionId"
      :props="defaultProps"
      @check="onTreeCheck"
      :default-expanded-keys="expandedKeys"
      class="custom-tree-container"
      ref="treeRef"
      @node-expand="onNodeExpand"
      @node-collapse="onNodeCollapse"
    >
      <template #default="{ node, data }">
        <div class="custom-tree-node">
          <div class="node-left">
            <span class="node-label">{{ node.label }}</span>
            <span class="menu-type" v-show="data.type != null">
              {{ menuTypeLabel[data.type as number] }}
            </span>
          </div>
          <div class="node-actions">
            <el-button type="primary" link @click.stop="update(data)">
              修改
            </el-button>
            <el-button type="primary" link @click.stop="save(data)">
              添加
            </el-button>
            <el-button type="danger" link @click.stop="del(node, data)">
              删除
            </el-button>
          </div>
        </div>
      </template>
    </el-tree>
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
        :model="menuParam"
        :rules="rules"
        ref="formRef"
        label-position="top"
      >
        <el-form-item label="父菜单: ">
          <div class="parent-selector">
            <el-tree-select
              placeholder="请选择父菜单"
              :render-after-expand="false"
              default-expand-all
              v-model="parentId"
              :data="menus"
              node-key="permissionId"
              :props="defaultProps"
              ref="parentSelectRef"
              @current-change="handleParentChange($event)"
              :check-strictly="true"
            />
            <el-button type="primary" @click="handleParentChange(null)">
              取消选择
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="菜单名称: " prop="name">
          <el-input v-model.trim="name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="权限key: " prop="permsKey">
          <el-input v-model.trim="permsKey" placeholder="请输入权限key" />
        </el-form-item>
        <el-form-item label="菜单层级: " prop="level">
          <el-tooltip
            content="自动计算层级，不允许修改"
            placement="top"
            effect="dark"
          >
            <el-input-number
              v-model="level"
              controls-position="right"
              disabled
            />
          </el-tooltip>
        </el-form-item>
        <el-form-item label="菜单排序: " prop="sort">
          <el-tooltip content="请拖动修改排序" placement="top" effect="dark">
            <el-input-number
              v-model="sort"
              controls-position="right"
              disabled
            />
          </el-tooltip>
        </el-form-item>
        <el-form-item label="菜单url: " prop="url">
          <el-input v-model.trim="url" placeholder="请输入菜单url" />
        </el-form-item>
        <el-form-item label="菜单类型: " prop="type">
          <el-select v-model="type" placeholder="请选择菜单类型">
            <el-option label="无" value="" />
            <el-option label="目录" :value="0" />
            <el-option label="页面" :value="1" />
            <el-option label="按钮" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="菜单图标: " prop="icon">
          <ElIconPicker v-model="icon"></ElIconPicker>
        </el-form-item>
        <el-form-item label="是否隐藏: " prop="hidden">
          <el-switch v-model="hidden" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item label="打开方式: " prop="openStyle">
          <el-radio-group v-model="openStyle">
            <el-radio :value="0">内部打开</el-radio>
            <el-radio :value="1">外部打开</el-radio>
          </el-radio-group>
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
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, toRefs, computed, nextTick } from 'vue'
import useUserStore from '@/store/modules/user.ts'
import type { PageParams } from '@/api/type.ts'
import usePageState from '@/composables/usePageState.ts'
import type {
  ElTree,
  ElTreeSelect,
  FormInstance,
  FormRules,
} from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Menu } from '@/api/acl/menu/type.ts'
import {
  reqAllPermissions,
  reqPermissionBatchUpdateSortAndLevel,
  reqPermissionDelete,
  reqPermissionInfo,
  reqPermissionSave,
  reqPermissionUpdate,
} from '@/api/acl/menu'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import {
  collapseAll,
  expand,
  expandAll,
  expandKeys,
} from '@/utils/el-tree-utils.ts'

const userStore = useUserStore()

/**
 * 分页参数
 */
const pageParams = usePageState<PageParams>({
  keyword: '',
  startTime: undefined,
  endTime: undefined,
})

const defaultProps = {
  label: 'name',
  children: 'children',
}

/**
 * 保存/修改菜单的参数对象
 */
const formRef = ref<FormInstance>()
const menuParam = reactive<Menu>({
  permissionId: undefined,
  parentId: undefined,
  name: '',
  permsKey: '',
  level: 1,
  sort: undefined,
  url: '',
  type: undefined,
  icon: '',
  hidden: 0,
  openStyle: 0,
  createTime: '',
  updateTime: '',
  version: 0,
  children: [] as Menu[],
})
const resetMenuParam = () => {
  Object.assign(menuParam, {
    permissionId: undefined,
    parentId: undefined,
    name: '',
    permsKey: '',
    level: 1,
    sort: undefined,
    url: '',
    type: undefined,
    icon: '',
    hidden: 0,
    openStyle: 0,
    createTime: '',
    updateTime: '',
    version: 0,
    children: [] as Menu[],
  })
}

/**
 * 新增/修改权限表单校验
 */
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入权限名', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' },
  ],
  permsKey: [
    { required: false, message: '请输入权限key', trigger: 'blur' },
    { min: 1, max: 500, message: '长度在 1 到 500 个字符', trigger: 'blur' },
  ],
})

/**
 * 菜单列表
 */
const expandedKeys = reactive<string[]>([])
const addExpandedKeys = (key: string) => {
  if (!expandedKeys.includes(key)) expandedKeys.push(key)
}
const removeExpandedKeys = (key: string) => {
  const idx = expandedKeys.indexOf(key)
  if (idx >= 0) expandedKeys.splice(idx, 1)
}

let menus = reactive<Menu[]>([])
const allMenus = ref<Menu[]>([]) // 完整未过滤的数据备份
const getMenus = async (loadExpandDefault: boolean = false) => {
  const list = await reqAllPermissions()
  allMenus.value = JSON.parse(JSON.stringify(list || []))
  menus.splice(0, menus.length, ...(list || []))
  if (loadExpandDefault) {
    defaultExpand()
  } else {
    expandKeys(expandedKeys, treeRef.value as InstanceType<typeof ElTree>)
  }
}

// 按关键字在本地过滤树
const filterLocal = async () => {
  collapseAll(treeRef.value as InstanceType<typeof ElTree>)
  const keyword = (pageParams.keyword ?? '').toString().trim().toLowerCase()
  const hasKeyword = !!keyword
  const hasStart = !!pageParams.startTime
  const hasEnd = !!pageParams.endTime
  const hasTimeFilter = hasStart || hasEnd

  if (!hasKeyword && !hasTimeFilter) {
    menus.splice(0, menus.length, ...JSON.parse(JSON.stringify(allMenus.value)))
    defaultExpand()
    return
  }

  const parseDate = (s?: string | null) => {
    if (!s) return null
    const base = s.length === 10 ? `${s} 00:00:00` : s
    const d = dayjs(base, 'YYYY-MM-DD HH:mm:ss', true)
    return d.isValid() ? d : null
  }

  const startD = parseDate(pageParams.startTime)
  let endD = parseDate(pageParams.endTime)
  // 若 endTime 仅为日期字符串，则扩展为当日末尾
  if (endD && pageParams.endTime && pageParams.endTime.length === 10) {
    endD = endD.endOf('day')
  }

  const res: Set<Menu> = new Set<Menu>()
  const expandRes: string[] = []
  const matchAndFilter = (nodes: Menu[], parentChain: Menu[] = []) => {
    for (const node of nodes) {
      const nodeId = node.permissionId ?? ''
      const nodeName = (node.name ?? '').toString().toLowerCase()
      const idMatch = nodeId == keyword
      const nameMatch = nodeName.includes(keyword as string)

      let timeMatch = false
      if (hasTimeFilter && node.createTime) {
        const ct = dayjs(node.createTime, 'YYYY-MM-DD HH:mm:ss', true)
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
        matchAndFilter(node.children as Menu[], parentChain.concat(node))
      }

      if ((idMatch || nameMatch) && timeMatch) {
        if (parentChain.length > 0) {
          expandRes.push(
            parentChain[parentChain.length - 1]?.permissionId as string,
          )
          res.add(parentChain[0] as Menu)
        } else {
          res.add(node)
        }
      }
    }
  }

  matchAndFilter(allMenus.value)
  menus.splice(0, menus.length, ...(res || []))
  nextTick(() => {
    expandKeys(expandRes, treeRef.value as InstanceType<typeof ElTree>)
  })
}

const hasChildren = (node: Menu) => {
  return Array.isArray(node.children) && node.children.length > 0
}

const defaultExpand = () => {
  expandedKeys.splice(0, expandedKeys.length)
  collapseAll(treeRef.value as InstanceType<typeof ElTree>)
}

const onNodeExpand = (data: Menu) => {
  addExpandedKeys(data.permissionId as string)
}
const onNodeCollapse = (data: Menu) => {
  removeExpandedKeys(data.permissionId as string)
}

const resetParam = async () => {
  Object.assign(pageParams, {
    current: 1,
    size: 10,
    keyword: '',
    startTime: null,
    endTime: null,
  })

  menus.splice(
    0,
    menus.length,
    ...JSON.parse(JSON.stringify(allMenus.value || [])),
  )
  defaultExpand()
}

const treeRef = ref<InstanceType<typeof ElTree>>()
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
    expandAll(treeRef.value as InstanceType<typeof ElTree>)
  }
}
// 递归提取所有 permissionId
let collectCanExpandKeys = computed(() => {
  const ids: string[] = []
  const dfs = (arr: Menu[]) => {
    for (const it of arr) {
      if (
        it.permissionId != null &&
        Array.isArray(it.children) &&
        it.children.length > 0
      )
        ids.push(it.permissionId)
      if (Array.isArray(it.children) && it.children.length) dfs(it.children)
    }
  }
  dfs(menus)
  return ids
})

/**
 * 获取菜单列表
 */
onMounted(async () => {
  await getMenus(true)
})

enum MenuType {
  DIRECTORY = 0,
  PAGE = 1,
  BUTTON = 2,
}

const menuTypeLabel: Record<number, string> = {
  [MenuType.DIRECTORY]: '目录',
  [MenuType.PAGE]: '页面',
  [MenuType.BUTTON]: '按钮',
}

/**
 * 打开新增菜单抽屉
 */
let drawer = ref<boolean>(false)
let drawerTitle = ref<string>('')
const parentSelectRef = ref<InstanceType<typeof ElTreeSelect> | null>(null)
let selectedParent = ref<Menu | null>(null)
const save = (parent?: Menu) => {
  drawer.value = true
  drawerTitle.value = '添加菜单'

  resetMenuParam()

  if (parent) {
    menuParam.parentId = parent.permissionId
    const children = (parent.children as Menu[] | undefined)?.length ?? 0
    menuParam.sort = children + 1
    menuParam.level = ((parent.level as number) ?? 0) + 1
  } else {
    menuParam.sort = (menus.length ?? 0) + 1
    menuParam.level = 1
    menuParam.parentId = undefined
  }
}

const update = async (row: Menu) => {
  drawer.value = true
  drawerTitle.value = '修改菜单'
  nextTick(() => {
    formRef.value?.resetFields?.()
  })

  let menuInfo = await reqPermissionInfo(row.permissionId as string)
  Object.assign(menuParam, {
    ...menuInfo,
  })
}

const handleParentChange = (parent: any) => {
  if (parent) {
    const children = (parent.children as Menu[] | undefined)?.length ?? 0
    menuParam.sort = children + 1
    menuParam.level = ((parent.level as number) ?? 0) + 1
  } else {
    menuParam.sort = (menus.length ?? 0) + 1
    menuParam.level = 1
    menuParam.parentId = undefined
  }
}

/**
 * 保存/修改权限
 * @param validated
 */
let router = useRouter()
const toSave = async (validated: FormInstance) => {
  if (!validated) return
  await validated.validate()

  if (menuParam.permissionId) {
    await reqPermissionUpdate(menuParam)
    ElMessage.success('修改成功')
  } else {
    await reqPermissionSave(menuParam)
    ElMessage.success('保存成功')
  }
  drawer.value = false
  await getMenus()

  // 自动展开父级
  if (menuParam.parentId) {
    const key = menuParam.parentId
    if (!expandedKeys.includes(key)) expandedKeys.push(key)
    expand(key, treeRef.value as InstanceType<typeof ElTree>)
  }

  // 如果当前登录的用户包含当前修改的权限，则重新获取用户信息并刷新路由
  if (userStore?.user?.permissionNames.includes(menuParam.name as string)) {
    await userStore.getUserInfoAndRoutes(router)
  }
}

/**
 * 删除菜单
 * @param _node 当前行node
 * @param data 当前行数据
 */
const del = async (_node: any, data: Menu) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${data.name} 菜单吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqPermissionDelete(data.permissionId as string)
  ElMessage.success('删除成功')

  if (data.parentId) {
    removeExpandedKeys(data.parentId as string)
  }

  await getMenus()

  // 如果当前登录的用户包含当前修改的权限，则重新获取用户信息并刷新路由
  if (userStore?.user?.permissionNames.includes(data.name as string)) {
    await userStore.getUserInfoAndRoutes(router)
  }
}

/**
 * 批量删除
 */
const selectedRows = ref<string[]>([])
const isDeleting = ref(false)

const onTreeCheck = (
  _checkedNodes: any,
  { checkedKeys }: { checkedKeys: string[] },
) => {
  selectedRows.value = checkedKeys
}

const batchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的菜单')
    return
  }

  // 弹确认框
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 个菜单吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  if (!selectedRows.value.length) {
    ElMessage.error('未发现有效菜单 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqPermissionDelete(selectedRows.value)

    ElMessage.success('删除成功')
    selectedRows.value = []
    await getMenus(true)
    await userStore.getUserInfoAndRoutes(router)
  } catch (err) {
    console.error('批量删除失败', err)
    ElMessage.error('删除失败，请重试')
  } finally {
    isDeleting.value = false
  }
}

/**
 * 拖动修改排序
 */
const onNodeDrop = async (draggingNode: any, dropNode: any, type: any) => {
  let dragging = draggingNode.data as Menu
  let drop = dropNode.data as Menu
  if (dragging == drop) return false

  let updateList = [] as Menu[]

  let level = drop.level as number
  let version = dragging.version as number
  if (type === 'inner') {
    dragging.parentId = drop.permissionId
    dragging.level = level + 1
    dragging.sort = (drop.children as Menu[]).length
    dragging.version = version

    if (dragging.children && dragging.children.length > 0) {
      let children = handleChildren(dragging.children, dragging.level)
      updateList.push(...children)
    }

    updateList.push(dragging)
  } else {
    const parent = dropNode.parent
    // 观察node发现即使dropNode是根节点，它的parent的childNodes也包含了siblings
    let siblings = parent.childNodes ?? []
    for (let i = 0; i < siblings.length; i++) {
      let node = siblings[i]
      updateList.push({
        permissionId: node.data.permissionId,
        parentId: drop.parentId,
        sort: i + 1,
        level: level,
        version: node.data.version,
      })
    }

    if (dragging.children && dragging.children.length > 0) {
      let children = handleChildren(dragging.children, level)
      updateList.push(...children)
    }
  }

  await reqPermissionBatchUpdateSortAndLevel(updateList)
  ElMessage.success('修改成功')
  await getMenus()
  await userStore.getUserInfoAndRoutes(router)

  return true
}

const handleChildren = (list: Menu[], level: number) => {
  list.forEach((item) => {
    item.level = level + 1
  })
  return list
}

const { keyword, startTime, endTime } = toRefs(pageParams)

const {
  parentId,
  name,
  permsKey,
  level,
  url,
  type,
  icon,
  hidden,
  openStyle,
  sort,
} = toRefs(menuParam)
</script>

<style scoped lang="scss">
@use '@/styles/layout-common' as layout;

.custom-tree-container {
  margin-top: 10px;

  :deep(.el-tree-node__content) {
    height: 30px;
  }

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
    }

    .node-label {
      /* 防止超长文本撑开布局，省略显示 */
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }

    .menu-type {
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

    .node-actions {
      display: flex;
      align-items: center; /* 按钮垂直居中 */
      gap: 5px;

      .el-button + .el-button {
        margin: 0;
      }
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
