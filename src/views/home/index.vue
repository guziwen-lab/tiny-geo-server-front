<template>
  <div class="box">
    <el-card>
      <div class="title">
        <img class="avatar" :src="avatarUrl" alt="avatar" />
        <div class="title-content">
          <h3>{{ getGreetings() }}, {{ nickname }}</h3>
          <p>{{ setting.title }}</p>
        </div>
      </div>
    </el-card>
    <div class="content">
      <svg-icon name="welcome" width="500px" height="500px"></svg-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import userUserStore from '@/store/modules/user'
import { storeToRefs } from 'pinia'
import { toRefs } from 'vue'
import type { Ref } from 'vue'
import { getGreetings } from '@/utils/time'
import setting from '@/setting.ts'

let userStore = userUserStore()
const { user, avatarUrl } = storeToRefs(userStore)
const { nickname } = toRefs((user as Ref).value)
</script>

<style scoped lang="scss">
.box {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .title {
    display: flex;
    gap: 20px;
    align-items: center;

    .title-content {
      h3 {
        font-size: 40px;
        font-weight: 900;
      }

      p {
        margin-top: 30px;
        font-style: italic;
        color: #888888;
      }
    }

    .avatar {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      border: black solid 1px;
    }
  }

  .content {
    display: flex;
    justify-content: center;
  }
}
</style>
