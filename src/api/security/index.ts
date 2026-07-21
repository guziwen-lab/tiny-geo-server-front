import { get, post } from '@/utils/http.ts'
import type { LoginForm, Route, User } from './type.ts'
import qs from 'qs'

enum API {
  CAPTCHA_URL = '/captcha',
  LOGIN_URL = '/login',
  USER_INFO_URL = '/info',
  LOGOUT_URL = '/logout',
  USER_ROUTE = '/route',
}

export const reqCaptcha = async (uuid: string) => {
  const res = await get<Blob>(API.CAPTCHA_URL, {
    // 拿到原始响应体 blob，所以不解包后端封装
    unwrapResponse: false,
    // axios responseType，确保 axios/instance 以二进制方式处理
    responseType: 'blob',
    // 加时间戳避免浏览器或中间缓存，携带 uuid 给后端识别
    params: { t: Date.now(), uuid },
  })

  // res 是 AxiosResponse<R<Blob>>（因为 unwrapResponse: false），axios 会把实际 response.data 设为 Blob
  return res.data as unknown as Blob
}

export const reqLogin = (data: LoginForm) =>
  post<string>(API.LOGIN_URL, qs.stringify(data), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })

export const reqUserInfo = () => get<User>(API.USER_INFO_URL)

export const reqLogout = () => get<void>(API.LOGOUT_URL)

export const reqUserRoutes = () => get<Route[]>(API.USER_ROUTE)
