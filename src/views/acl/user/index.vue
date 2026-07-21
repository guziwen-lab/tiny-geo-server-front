<template>
  <el-card>
    <el-form :inline="true" class="form">
      <div class="form-left">
        <el-form-item label="搜索: " class="grow-input">
          <el-input
            v-model="keyword"
            clearable
            placeholder="请输入用户名 | ID | 昵称"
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
          <el-button type="primary" @click="getUsers">搜索</el-button>
          <el-button type="primary" plain @click="resetParam">重置</el-button>
        </el-form-item>
      </div>
    </el-form>
  </el-card>
  <el-card class="list">
    <el-button v-perms="'sys:user:save'" type="primary" @click="saveUser">
      添加
    </el-button>
    <el-button
      type="danger"
      :disabled="selectedRows.length === 0 || isDeleting"
      :loading="isDeleting"
      @click="batchDelete"
      v-perms="'sys:user:delete'"
    >
      批量删除
      <span v-if="selectedRows.length">（{{ selectedRows.length }}）</span>
    </el-button>
    <el-table
      :border="true"
      class="table"
      :data="users"
      show-overflow-tooltip
      @selection-change="onSelectionChange"
      ref="tableRef"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" width="60" type="index" />
      <el-table-column property="nickname" label="昵称" width="120" />
      <el-table-column property="username" label="用户名" width="120" />
      <el-table-column property="roleNames" label="用户角色" />
      <el-table-column property="createTime" label="创建时间" width="170" />
      <el-table-column property="updateTime" label="更新时间" width="170" />
      <el-table-column label="操作" width="290">
        <template v-slot="{ row }">
          <el-button
            type="primary"
            size="default"
            @click="updateUser(row)"
            icon="User"
            v-perms="'sys:user:update'"
          >
            编辑
          </el-button>
          <el-button
            type="info"
            size="default"
            @click="unlock(row)"
            icon="Unlock"
            v-perms="'sys:user:unlock'"
          >
            解锁
          </el-button>
          <el-button
            type="danger"
            size="default"
            @click="del(row)"
            icon="Delete"
            v-perms="'sys:user:delete'"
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
      <el-form :model="user" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="用户名: " prop="username">
          <el-input v-model.trim="username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="昵称: " prop="nickname">
          <el-input v-model.trim="nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="密码: " prop="password" :required="!user.userId">
          <el-input
            type="password"
            v-model.trim="password"
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-form-item label="上传头像: ">
          <el-upload
            class="avatar-uploader"
            :http-request="uploadAvatar"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            :auto-upload="true"
          >
            <img v-if="imageUrl" :src="imageUrl" class="avatar" alt="" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-button type="primary" @click="setRole">分配角色</el-button>
        <el-button type="primary" @click="setDept">分配部门</el-button>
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
    v-model="roleDrawer"
    :close-on-click-modal="true"
    :append-to-body="true"
    resizable
    size="40%"
  >
    <template #header>
      <h4>分配角色</h4>
    </template>
    <template #default>
      <el-form :model="user" label-position="top">
        <el-form-item label="用户名: " prop="username">
          <el-input v-model.trim="username" disabled />
        </el-form-item>
        <el-form-item label="昵称: " prop="nickname">
          <el-input v-model.trim="nickname" disabled />
        </el-form-item>
        <el-form-item label="角色">
          <el-checkbox
            v-model="checkAll"
            :indeterminate="isIndeterminate"
            @change="checkAllRoles"
            class="role-wrapper"
          >
            全选
          </el-checkbox>
          <el-checkbox-group v-model="roleIds" @change="checkedRoles">
            <el-checkbox
              v-for="role in roles"
              :key="role.roleId"
              :label="role.roleName"
              :value="role.roleId"
            >
              {{ role.roleName }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
    </template>
  </el-drawer>
  <el-drawer
    v-model="deptDrawer"
    :close-on-click-modal="true"
    :append-to-body="true"
    resizable
    size="70%"
  >
    <template #header>
      <h4>分配部门</h4>
    </template>
    <template #default>
      <DeptSearch
        :params="deptParams"
        @update:params="(v) => Object.assign(deptParams, v)"
        @search="filterLocal"
        @reset="resetDeptParam"
        :switch-disabled="true"
      />
      <DeptTable
        :data="deptList"
        :expanded-keys="expandedKeys"
        :table-key="tableKey"
        @expand-change="onExpandChange"
        @update:selected-rows="(rows) => (selectedDeptRows = rows)"
        :switch-disabled="true"
        :showActions="false"
        :selectedRowsProp="selectedDeptRows"
        ref="deptTableRef"
      >
        <template #toolbar>
          <el-button type="primary" @click="toggleExpand">
            {{ expandAllBtn ? '收起' : '展开' }}
          </el-button>
        </template>
      </DeptTable>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { getFileUrl, uploadFile } from '@/api/file'
import { reqAllRoles } from '@/api/acl/role'
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
} from 'vue'
import {
  reqUserDelete,
  reqUserInfo,
  reqUserPage,
  reqUserSave,
  reqUserUnlock,
  reqUserUpdate,
} from '@/api/acl/user'
import type { User, UserParam } from '@/api/acl/user/type.ts'
import type { PageParams } from '@/api/type.ts'
import useUserStore from '@/store/modules/user.ts'
import type {
  CheckboxValueType,
  FormInstance,
  FormRules,
  UploadProps,
} from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import usePageState from '@/composables/usePageState.ts'
import type { Role } from '@/api/acl/role/type.ts'
import type {
  DepartmentEntity,
  DeptPageParams,
} from '@/api/acl/department/type.ts'
import DeptTable from '@/views/acl/department/DeptTable.vue'
import { reqDeptTree } from '@/api/acl/department'
import DeptSearch from '@/views/acl/department/DeptSearch.vue'
import dayjs from 'dayjs'

/**
 * 上传头像
 */
const imageUrl = ref('')

const uploadAvatar = async (options: any) => {
  console.log('[uploadAvatar]')
  try {
    const file = options.file as File
    const fileEntity = await uploadFile(file)
    options.onSuccess?.(fileEntity)
  } catch (err) {
    console.error('上传失败:', err)
    options.onError?.(err)
  }
}

const handleAvatarSuccess: UploadProps['onSuccess'] = async (uploadFile) => {
  if (!uploadFile) return
  imageUrl.value = await getFileUrl(uploadFile.id as string)
  user.avatar = uploadFile.id
}

const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (!['image/jpeg', 'image/png', 'image/gif'].includes(rawFile.type)) {
    ElMessage.error('头像必须是 JPG|PNG|GIF 格式')
    return false
  } else if (rawFile.size / 1024 / 1024 > 20) {
    ElMessage.error('头像必须不超过 20MB')
    return false
  }
  return true
}

const userStore = useUserStore()

const formRef = ref<FormInstance>()

let drawer = ref<boolean>(false)
let drawerTitle = ref<string>('')

/**
 * 保存/修改用户的参数对象
 */
let user = reactive<UserParam>({
  userId: undefined,
  username: '',
  nickname: '',
  password: '',
  roleIds: [],
  deptIds: [],
  avatar: undefined,
})
const resetUser = () => {
  Object.assign(user, {
    userId: undefined,
    username: '',
    nickname: '',
    password: '',
    roleIds: [],
    avatar: undefined,
  })
  checkAll.value = false
  isIndeterminate.value = false
  nextTick(() => {
    formRef.value?.resetFields?.()
  })
  imageUrl.value = ''
}

/**
 * 新增/修改用户表单校验
 */
const rules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' },
  ],
  nickname: [
    {
      required: true,
      message: '请输入昵称',
      trigger: 'blur',
      validator: (_rule: any, value: string) => {
        return value.length >= 2
      },
    },
  ],
  password: [
    {
      validator: (_rule: any, value: string, callback: any) => {
        const v = (value ?? '').trim()
        // 新增（user.userId 不存在） => 必填
        if (!user.userId) {
          if (!v) {
            return callback(new Error('请输入密码'))
          }
          if (v.length < 6) {
            return callback(new Error('最少 6 个字符'))
          }
          return callback()
        }

        // 编辑（user.userId 存在） => 如果为空则跳过校验，如果不为空则校验长度
        if (!v) {
          return callback()
        }
        if (v.length < 6) {
          return callback(new Error('最少 6 个字符'))
        }
        return callback()
      },
      trigger: 'blur',
    },
  ],
})

const unlock = (row: User) => {
  ElMessageBox.confirm('确定要解锁吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await reqUserUnlock(row.userId as string)
  })
}

/**
 * 打开新增用户抽屉
 */
const saveUser = () => {
  drawer.value = true
  drawerTitle.value = '添加用户'
  resetUser()
}

/**
 * 打开编辑用户抽屉
 * @param row 当前行
 */
const updateUser = async (row: User) => {
  drawer.value = true
  drawerTitle.value = '编辑用户'
  nextTick(() => {
    formRef.value?.resetFields?.()
  })

  let userInfo = await reqUserInfo(row.userId as string)
  Object.assign(user, {
    userId: userInfo.userId,
    username: userInfo.username,
    nickname: userInfo.nickname,
    password: '',
    roleIds: userInfo.roleEntities?.map((role) => role.roleId),
    deptIds: userInfo.departmentEntities?.map((dept) => dept.id),
    avatar: userInfo.avatar,
  })

  selectedDeptRows.value = userInfo.departmentEntities ?? []

  if (userInfo.avatar) {
    try {
      imageUrl.value = await getFileUrl(userInfo.avatar)
    } catch {
      imageUrl.value = ''
    }
  } else {
    imageUrl.value = ''
  }
}

/**
 * 保存/修改用户
 * @param validated
 */
const toSave = async (validated: FormInstance) => {
  if (!validated) return
  await validated.validate()

  if (selectedDeptRows.value && selectedDeptRows.value.length > 0) {
    user.deptIds = selectedDeptRows.value.map((dept) => dept.id as string)
  }

  if (user.userId) {
    await reqUserUpdate(user)

    // 如果修改当前登录用户的信息，则重新获取用户信息
    if (user.userId === userStore.user?.userId) {
      await userStore.getUserInfo()
    }
    ElMessage.success('修改成功')
  } else {
    await reqUserSave(user)
    params.current = 1
    ElMessage.success('保存成功')
  }
  drawer.value = false
  await getUsers()
}

/**
 * 删除用户
 * @param row 当前行
 */
const del = async (row: User) => {
  try {
    await ElMessageBox.confirm(
      `确认删除 ${row.username} 用户吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  await reqUserDelete(row.userId as string)
  ElMessage.success('删除成功')

  await getUsers()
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

  await getUsers()
}

/**
 * 获取用户列表
 */
onMounted(async () => {
  await getUsers()
})

watch([() => params.current, () => params.size], () => {
  void getUsers()
})

let total = ref<number>(50)
let users = reactive<User[]>([])
const getUsers = async () => {
  const page = await reqUserPage(params)
  users.splice(0, users.length, ...(page.records || []))
  total.value = page.total
  params.current = page.current
  params.size = page.size
}

/**
 * 批量删除
 */
const tableRef = ref<any>(null)
const selectedRows = ref<User[]>([])
const isDeleting = ref(false)

const onSelectionChange = (rows: User[]) => {
  selectedRows.value = rows || []
}

const batchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的用户')
    return
  }

  // 弹确认框
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 个用户吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning' },
    )
  } catch {
    // 用户取消
    return
  }

  // 收集 id（过滤掉无 userId 的行）
  const ids = selectedRows.value
    .map((r) => r.userId)
    .filter(Boolean) as string[]

  if (!userStore.user) {
    ElMessage.error('未登录')
    return
  }
  if (ids.includes(userStore.user.userId)) {
    ElMessage.error('不能删除当前登录用户')
    return
  }

  if (!ids.length) {
    ElMessage.error('未发现有效用户 ID，无法删除')
    return
  }

  isDeleting.value = true
  try {
    await reqUserDelete(ids)

    ElMessage.success('删除成功')
    selectedRows.value = []
    tableRef.value?.clearSelection?.()
    await getUsers()
  } catch (err) {
    console.error('批量删除失败', err)
    ElMessage.error('删除失败，请重试')
  } finally {
    isDeleting.value = false
  }
}

/**
 * 修改部门
 */
const tableKey = ref(0)
const deptList = reactive<DepartmentEntity[]>([])
const allDeptList = ref<DepartmentEntity[]>([]) // 完整未过滤的数据备份
const deptDrawer = ref(false)
const setDept = async () => {
  deptDrawer.value = true
  await getDeptPage()
}
const getDeptPage = async () => {
  const data = await reqDeptTree()
  allDeptList.value = JSON.parse(JSON.stringify(data || []))
  deptList.splice(0, deptList.length, ...(data || []))
}

const deptTableRef = ref<InstanceType<typeof DeptTable> | null>(null)
const selectedDeptRows = ref<DepartmentEntity[]>([])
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
let collectCanExpandKeys = computed(() => {
  const ids: string[] = []
  const dfs = (arr: DepartmentEntity[]) => {
    for (const it of arr) {
      if (it.id != null && Array.isArray(it.children) && it.children.length > 0)
        ids.push(it.id)
      if (Array.isArray(it.children) && it.children.length) dfs(it.children)
    }
  }
  dfs(deptList)
  return ids
})

const deptParams = usePageState<DeptPageParams>({
  keyword: '',
  isActive: undefined,
  startTime: undefined,
  endTime: undefined,
})

const resetDeptParam = async () => {
  Object.assign(deptParams, {
    keyword: '',
    isActive: undefined,
    startTime: undefined,
    endTime: undefined,
  })

  expandedKeys.splice(0, expandedKeys.length)
  tableKey.value++
  await getDeptPage()
}

// 按关键字在本地过滤树
const filterLocal = async () => {
  const keyword = (deptParams.keyword ?? '').toString().trim().toLowerCase()
  const hasKeyword = !!keyword
  const hasStart = !!deptParams.startTime
  const hasEnd = !!deptParams.endTime
  const hasTimeFilter = hasStart || hasEnd
  const hasIsActive = deptParams.isActive != null

  if (!hasKeyword && !hasTimeFilter && !hasIsActive) {
    deptList.splice(
      0,
      deptList.length,
      ...JSON.parse(JSON.stringify(allDeptList.value)),
    )
    return
  }

  const parseDate = (s?: string | null) => {
    if (!s) return null
    const base = s.length === 10 ? `${s} 00:00:00` : s
    const d = dayjs(base, 'YYYY-MM-DD HH:mm:ss', true)
    return d.isValid() ? d : null
  }

  const startD = parseDate(deptParams.startTime)
  let endD = parseDate(deptParams.endTime)
  // 若 endTime 仅为日期字符串，则扩展为当日末尾
  if (endD && deptParams.endTime && deptParams.endTime.length === 10) {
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
        deptParams.isActive === undefined ||
        node.isActive === deptParams.isActive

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

  matchAndFilter(allDeptList.value)
  deptList.splice(0, deptList.length, ...(res || []))
}

const hasChildren = (node: DepartmentEntity) => {
  return Array.isArray(node.children) && node.children.length > 0
}

/**
 * 修改角色
 */
const roles = ref<Role[]>([])
const roleDrawer = ref(false)
const setRole = async () => {
  roles.value = await reqAllRoles()
  roleDrawer.value = true

  if (user.roleIds) checkedRoles(user.roleIds)
}

const checkAll = ref(false)
const isIndeterminate = ref(false)

const checkAllRoles = (val: CheckboxValueType) => {
  if (val) {
    user.roleIds?.splice(
      0,
      user.roleIds.length,
      ...(roles.value.map((item) => item.roleId) as string[]),
    )
  } else {
    user.roleIds?.splice(0, user.roleIds.length)
  }

  isIndeterminate.value = false
}
const checkedRoles = (value: CheckboxValueType[]) => {
  const checkedCount = value.length
  checkAll.value = checkedCount === roles.value.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < roles.value.length
}

const { current, size, keyword, startTime, endTime } = toRefs(params)
const { username, nickname, password, roleIds } = toRefs(user)
</script>

<style scoped lang="scss">
@use '@/styles/layout-common' as layout;

.role-wrapper {
  width: 100%;
}

.avatar-uploader {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;

  &:hover {
    border-color: var(--el-color-primary);
  }

  .el-upload {
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);
  }

  .el-icon.avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 178px;
    height: 178px;
    text-align: center;
  }

  .avatar {
    width: 178px;
    height: 178px;
  }
}
</style>
