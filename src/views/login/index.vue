<template>
  <div class="login_container">
    <el-row>
      <el-col :span="12" :xs="0" />
      <el-col :span="12" :xs="24">
        <el-form
          class="login_form"
          label-position="right"
          label-width="auto"
          :model="loginForm"
          :rules="rules"
          ref="validated"
          @keyup.enter="login"
        >
          <h1>欢迎使用</h1>
          <h2>请登录</h2>
          <el-form-item label="用户名" prop="username">
            <el-input :prefix-icon="User" v-model="username" />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              :prefix-icon="Lock"
              type="password"
              v-model="password"
              showPassword
            />
          </el-form-item>
          <el-form-item label="验证码" prop="captcha">
            <div class="captcha-wrapper">
              <el-input :prefix-icon="ChatSquare" v-model="captcha" />
              <img
                :src="captchaUrl"
                alt=""
                class="captcha-img"
                @click="createCaptcha"
              />
            </div>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              class="login_btn"
              @click="login"
              :loading="isLoading"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ChatSquare, Lock, User } from '@element-plus/icons-vue'
import { reactive, toRefs, ref, onMounted } from 'vue'
import useUserStore from '@/store/modules/user'
import { useRouter, useRoute } from 'vue-router'
import { ElNotification } from 'element-plus'
import { getGreetings } from '@/utils/time.ts'
import type { LoginForm } from '@/api/security/type.ts'
import type { FormRules } from 'element-plus'

let router = useRouter()

let userStore = useUserStore()

const captchaUrl = ref('')

const loginForm = reactive<LoginForm>({
  username: '',
  password: '',
  captcha: '',
  uuid: '',
})

onMounted(async () => {
  await createCaptcha()
})

const createCaptcha = async () => {
  let uuid = crypto.randomUUID()
  captchaUrl.value = await userStore.getCaptcha(uuid)
  loginForm.uuid = uuid
}

let rules = reactive<FormRules<LoginForm>>({
  username: [
    {
      required: true,
      message: '请输入用户名',
      trigger: 'blur',
    },
    {
      min: 3,
      message: '用户名长度至少3位',
      trigger: 'blur',
    },
  ],
  password: [
    {
      required: true,
      message: '请输入密码',
      trigger: 'blur',
    },
    {
      message: '密码长度至少6位',
      trigger: 'blur',
      validator: (_rule, value) => {
        return value.length >= 6
      },
    },
  ],
  captcha: [
    {
      required: true,
      message: '请输入验证码',
      trigger: 'blur',
    },
  ],
})

let validated = ref()
let route = useRoute()
let redirect = route.query.redirect as string
const login = async () => {
  await validated.value.validate()
  await doLogin()

  await router.push({ path: redirect || '/' })
}

let isLoading = ref(false)
const doLogin = async () => {
  isLoading.value = true
  try {
    await userStore.login(loginForm)
    await userStore.getUserInfoAndRoutes(router)
    ElNotification({
      type: 'success',
      message: '登录成功，欢迎回来',
      title: `Hi, ${userStore.user?.nickname}, ${getGreetings()}`,
    })
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    await createCaptcha()
    loginForm.captcha = ''
  } finally {
    isLoading.value = false
  }
}

const { username, password, captcha } = toRefs(loginForm)
</script>

<style scoped lang="scss">
.login_container {
  width: 100%;
  height: 100vh;
  background: url('@/assets/images/pexels-ben-cheung-140183-14962480.jpg')
    no-repeat center center;
  background-size: cover;
}

.login_form {
  position: relative;
  top: 30vh;
  width: 80%;
  background: url('@/assets/images/login_form.png') no-repeat center center;
  background-size: cover;
  padding: 20px;
  max-width: 600px;

  :deep(.el-form-item__label) {
    color: white;
  }

  h1 {
    color: white;
    font-size: 40px;
  }
  h2 {
    color: white;
    font-size: 20px;
    margin: 20px 0;
  }

  .captcha-wrapper {
    display: flex;
    align-items: center;
    gap: 20px;
    justify-content: space-between;
    width: 100%;

    .captcha-img {
      height: var(--el-component-size);
      cursor: pointer;
      border-radius: var(--el-border-radius-base);
    }
  }

  .login_btn {
    width: 100%;
  }

  :deep(.el-form-item__label::before) {
    display: none;
  }
}
</style>
