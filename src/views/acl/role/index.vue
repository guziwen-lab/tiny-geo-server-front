<template>
  <el-card>
    <el-form :inline="true" class="form">
      <div class="form-left">
        <el-form-item label="搜索: " class="grow-input">
          <el-input
            v-model="keyword"
            clearable
            placeholder="请输入角色名 | ID"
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
          <el-button type="primary" @click="getRoles">搜索</el-button>
          <el-button type="primary" plain @click="resetParam">重置</el-button>
        </el-form-item>
      </div>
    </el-form>
  </el-card>
  <el-card class="list">
    <el-button type="primary" @click="saveRole" v-perms="'sys:role:save'">
      添加
    </el-button>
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
      :data="roles"
      show-overflow-tooltip
      @selection-change="onSelectionChange"
      ref="tableRef"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" width="60" type="index" />
      <el-table-column property="roleName" label="角色名称" width="120" />
      <el-table-column property="remark" label="备注" />
      <el-table-column property="permissionNames" label="角色权限" />
      <el-table-column property="createTime" label="创建时间" width="170" />
      <el-table-column property="updateTime" label="更新时间" width="170" />
      <el-table-column label="操作" width="240">
        <template v-slot="{ row }">
          <el-button
            type="primary"
            size="default"
            @click="updateRole(row)"
            icon="Setting"
            v-perms="'sys:role:update'"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            size="default"
            @click="del(row)"
            icon="Delete"
            v-perms="'sys:role:delete'"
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
      <el-form :model="role" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="角色名: " prop="roleName">
          <el-input v-model.trim="roleName" placeholder="请输入角色名" />
        </el-form-item>
        <el-form-item label="备注: " prop="remark">
          <el-input v-model.trim="remark" placeholder="请输入备注" />
        </el-form-item>
        <el-button type="primary" @click="setPermission">分配权限</el-button>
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
    v-model="permissionDrawer"
    :close-on-click-modal="true"
    :append-to-body="true"
    resizable
    size="40%"
  >
    <template #header>
      <h4>分配权限</h4>
    </template>
    <template #default>
      <el-button type="primary" @click="toggleExpand">
        {{ expandAllBtn ? '收起' : '展开' }}
      </el-button>
      <el-tree
        ref="treeRef"
        style="max-width: 600px"
        :data="permissions"
        show-checkbox
        node-key="permissionId"
        :props="defaultProps"
        @check="onTreeCheck"
        :default-checked-keys="permissionIds"
        :default-expanded-keys="expandedKeys"
        :check-strictly="true"
        @node-expand="onNodeExpand"
        @node-collapse="onNodeCollapse"
      />
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import {
  onMounted,
  reactive,
  toRefs,
  ref,
  watch,
  nextTick,
  computed,
} from 'vue'
import useUserStore from '@/store/modules/user.ts'
import type { PageParams } from '@/api/type.ts'
import usePageState from '@/composables/usePageState.ts'
import type { Role, RoleParam } from '@/api/acl/role/type.ts'
import {
  reqRoleDelete,
  reqRoleInfo,
  reqRolePage,
  reqRoleSave,
  reqRoleUpdate,
} from '@/api/acl/role'
import type { ElTree, FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Menu } from '@/api/acl/menu/type.ts'
import { reqAllPermissions } from '@/api/acl/menu'
import { useRouter } from 'vue-router'
import { collapseAll, expandAll } from '@/utils/el-tree-utils.ts'

const userStore = useUserStore()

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

  await getRoles()
}

/**
 * 新增/修改角色表单校验
 */
const rules = reactive<FormRules>({
  roleName: [
    { required: true, message: '请输入角色名', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' },
  ],
})

/**
 * 保存/修改角色的参数对象
 */
let role = reactive<RoleParam>({
  roleId: undefined,
  roleName: '',
  remark: '',
  permissionIds: [],
  permissions: [],
})
const resetRole = () => {
  Object.assign(role, {
    roleId: undefined,
    roleName: '',
    remark: '',
  })
  nextTick(() => {
    formRef.value?.resetFields?.()
  })
}

let drawer = ref<boolean>(false)
let drawerTitle = ref<string>('')

/**
 * 打开新增角色抽屉
 */
const saveRole = () => {
  drawer.value = true
  drawerTitle.value = '添加角色'
  resetRole()
}

/**
 * 打开编辑角色抽屉
 * @param row 当前行
 */
const updateRole = async (row: Role) => {
  drawer.value = true
  drawerTitle.value = '编辑角色'
  nextTick(() => {
    formRef.value?.resetFields?.()
  })

  let roleInfo = await reqRoleInfo(row.roleId as string)
  Object.assign(role, {
    ...roleInfo,
  })

  if (roleInfo.permissions && roleInfo.permissions.length > 0) {
    role.permissionIds = roleInfo.permissions?.map(
      (permission) => permission.permissionId,
    ) as string[]
  } else {
    role.permissionIds = []
  }
}

/**
 * 保存/修改角色
 * @param validated
 */
let router = useRouter()
const formRef = ref<FormInstance>()
const toSave = async (validated: FormInstance) => {
  if (!validated) return
  await validated.validate()

  if (role.roleId) {
    await reqRoleUpdate(role)

    // 如果修改当前登录用户的信息，则重新获取用户信息
    if (userStore?.user?.roles.includes(role.roleName as string)) {
      await userStore.getUserInfoAndRoutes(router)
    }

    ElMessage.success('修改成功')
  } else {
    await reqRoleSave(role)
    params.current = 1
    ElMessage.success('保存成功')
  }
  drawer.value = false
  await getRoles()
}

/**
 * 修改权限
 */
const permissions = ref<Menu[]>([])
const expandedKeys = reactive<string[]>([])
const onNodeExpand = (data: Menu) => {
  addExpandedKeys(data.permissionId as string)
}
const onNodeCollapse = (data: Menu) => {
  removeExpandedKeys(data.permissionId as string)
}
const addExpandedKeys = (key: string) => {
  if (!expandedKeys.includes(key)) expandedKeys.push(key)
}
const removeExpandedKeys = (key: string) => {
  const idx = expandedKeys.indexOf(key)
  if (idx >= 0) expandedKeys.splice(idx, 1)
}
const permissionDrawer = ref<boolean>(false)
const setPermission = async () => {
  permissions.value = await reqAllPermissions()
  permissionDrawer.value = true
  expandedKeys.splice(0, expandedKeys.length)
}

const defaultProps = {
  label: 'name',
  children: 'children',
}

const onTreeCheck = (
  _checkedNodes: any,
  { checkedKeys }: { checkedKeys: string[] },
) => {
  role.permissionIds = checkedKeys
}

const treeRef = ref<InstanceType<typeof ElTree> | null>(null)
const expandAllBtn = computed(() => {
  const a = new Set(collectAllCanExpandKeys.value)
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
      ...(collectAllCanExpandKeys.value || []),
    )
    expandAll(treeRef.value as InstanceType<typeof ElTree>)
  }
}

// 递归提取所有 permissionId
const collectAllCanExpandKeys = computed(() => {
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
  dfs(permissions.value)
  return ids
})

const defaultExpand = () => {
  expandedKeys.splice(0, expandedKeys.length)
  collapseAll(treeRef.value as InstanceType<typeof ElTree>)
}

/**
 * 获取角色列表
 */
onMounted(async () => {
  await getRoles()
})

watch([() => params.current, () => params.size], () => {
  void getRoles()
})

let total = ref<number>(50)
let roles = reactive<Role[]>([])
const getRoles = async () => {
  const page = await reqRolePage(params)
  roles.splice(0, roles.length, ...(page.records || []))
  total.value = page.total
  params.current = page.current
  params.size = page.size
}

/**
 * 删除角色
 * @param row 当前行
 */
const del = async (row: Role) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${row.roleName} 角色吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqRoleDelete(row.roleId as string)
  ElMessage.success('删除成功')

  await getRoles()
}

/**
 * 批量删除
 */
const tableRef = ref<any>(null)
const selectedRows = ref<Role[]>([])
const isDeleting = ref(false)

const onSelectionChange = (rows: Role[]) => {
  selectedRows.value = rows || []
}

const batchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的角色')
    return
  }

  // 弹确认框
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 个角色吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  // 收集 id（过滤掉无 roleId 的行）
  const ids = selectedRows.value
    .map((r) => r.roleId)
    .filter(Boolean) as string[]

  if (!ids.length) {
    ElMessage.error('未发现有效角色 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqRoleDelete(ids)

    ElMessage.success('删除成功')
    selectedRows.value = []
    tableRef.value?.clearSelection?.()
    await getRoles()
  } catch (err) {
    console.error('批量删除失败', err)
    ElMessage.error('删除失败，请重试')
  } finally {
    isDeleting.value = false
  }
}

const { current, size, keyword, startTime, endTime } = toRefs(params)
const { roleName, remark, permissionIds } = toRefs(role)
</script>

<style scoped lang="scss">
@use '@/styles/layout-common' as layout;
</style>
