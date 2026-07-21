<template>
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
import type { FormInstance } from 'element-plus'
import DeptSearch from '@/views/acl/department/DeptSearch.vue'
import DeptTable from '@/views/acl/department/DeptTable.vue'
</script>

<style scoped lang="scss"></style>
