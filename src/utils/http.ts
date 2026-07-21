import axios from 'axios'
import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'
import { ElMessage } from 'element-plus'
import useUserStore from '@/store/modules/user.ts'

/**
 * 通用后端响应结构（泛型）
 */
export interface R<T = any> {
  code: number
  msg: string
  data: T
}

/**
 * 自定义请求配置：在 axios 配置上扩展两个控制项
 * - unwrapResponse: 是否自动返回 data（默认 true）
 * - showError: 是否自动显示后端错误消息（默认 true）
 */
export interface RequestConfig<D = any> extends AxiosRequestConfig<D> {
  unwrapResponse?: boolean
  showError?: boolean
}

const instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  timeout: Number(import.meta.env.VITE_TIMEOUT) || 10000,
})

/**
 * 请求拦截器
 * - 从 localStorage/sessionStorage 取 token（示例）
 * - 你也可以改成从 pinia/vuex 或 context 中取
 */
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore()
    const token = userStore.token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      // config.headers.token = token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

/**
 * 响应拦截器
 * - 统一判断后端 code
 * - 默认解包并返回 res.data（但我们在导出的 helper 中进一步控制类型）
 */
instance.interceptors.response.use(
  (response: AxiosResponse) => {
    // 先直接返回 response，让上层 helper 决定要不要解包
    return response
  },
  (error) => {
    // 网络或响应级错误（如 4xx/5xx）
    const status = error?.response?.status
    let message: string

    if (!error?.response) {
      message = '网络异常或请求未发出'
    } else {
      switch (status) {
        case 401:
          message = 'token 失效，请重新登录'
          break
        case 403:
          message = '拒绝访问'
          break
        case 404:
          message = '请求错误，未找到该资源'
          break
        case 405:
          message = '请求方法未允许'
          break
        case 408:
          message = '请求超时'
          break
        case 500:
          message = '服务器端出错'
          break
        default:
          // 若后端有错误消息则优先显示
          message = error?.response?.data?.msg || error.message || '未知错误'
          break
      }
    }

    ElMessage({
      type: 'error',
      message,
    })

    return Promise.reject(error)
  },
)

/**
 * Helper 封装：统一调用 axios 并处理后端封装 R<T>
 * - 如果 config.unwrapResponse !== false，则返回 Promise<T>
 * - 否则返回原始 AxiosResponse<R<T>>
 */
// overload：当 config.unwrapResponse === false 时返回原始 AxiosResponse<R<T>>
function request<T = any, D = any>(
  method: 'get' | 'delete',
  url: string,
  config: RequestConfig<D> & { unwrapResponse: false },
): Promise<AxiosResponse<R<T>>>

function request<T = any, D = any>(
  method: 'post' | 'put',
  url: string,
  data: D | undefined,
  config: RequestConfig<D> & { unwrapResponse: false },
): Promise<AxiosResponse<R<T>>>

// overload：默认（或 unwrapResponse !== false）返回解包后的 T
function request<T = any, D = any>(
  method: 'get' | 'delete',
  url: string,
  config?: RequestConfig<D>,
): Promise<T>

function request<T = any, D = any>(
  method: 'post' | 'put',
  url: string,
  data?: D,
  config?: RequestConfig<D>,
): Promise<T>

// 实现签名（最后一个）
async function request<T = any, D = any>(
  method: 'get' | 'post' | 'put' | 'delete',
  url: string,
  dataOrConfig?: D | RequestConfig<D>,
  maybeConfig?: RequestConfig<D>,
): Promise<T | AxiosResponse<R<T>>> {
  let config: RequestConfig<D>
  let data: D | undefined

  if (method === 'get' || method === 'delete') {
    config =
      (dataOrConfig as RequestConfig<D>) ??
      (maybeConfig as RequestConfig<D>) ??
      {}
  } else {
    data = dataOrConfig as D
    config = (maybeConfig as RequestConfig<D>) ?? {}
  }

  const unwrap = config.unwrapResponse !== false
  const showError = config.showError !== false

  try {
    let res: AxiosResponse<R<T>>
    if (method === 'get')
      res = await instance.get<any, AxiosResponse<R<T>>, D>(url, config)
    else if (method === 'delete')
      res = await instance.delete<any, AxiosResponse<R<T>>, D>(url, config)
    else if (method === 'post')
      res = await instance.post<any, AxiosResponse<R<T>>, D>(url, data, config)
    else
      res = await instance.put<any, AxiosResponse<R<T>>, D>(url, data, config)

    if (!unwrap) {
      return res as AxiosResponse<R<T>>
    }

    const body = res.data
    const ok = body && body.code === 0
    if (ok) {
      return body.data as T
    } else {
      if (showError) {
        ElMessage({ type: 'error', message: body?.msg || '请求失败' })
      }
      return Promise.reject({
        ...body,
        __axios_response: res,
      })
    }
  } catch (err) {
    return Promise.reject(err)
  }
}

/**
 * 常用方法导出：返回值是解包后的 data（或根据配置返回原始响应）
 */
// get overloads
export function get<T = any, D = any>(
  url: string,
  config: RequestConfig<D> & { unwrapResponse: false },
): Promise<AxiosResponse<R<T>>>
export function get<T = any, D = any>(
  url: string,
  config?: RequestConfig<D>,
): Promise<T>
export function get<T = any, D = any>(url: string, config?: RequestConfig<D>) {
  return request<T, D>('get', url, config as RequestConfig<D>)
}

// post overloads
export function post<T = any, D = any>(
  url: string,
  data: D | undefined,
  config: RequestConfig<D> & { unwrapResponse: false },
): Promise<AxiosResponse<R<T>>>
export function post<T = any, D = any>(
  url: string,
  data?: D,
  config?: RequestConfig<D>,
): Promise<T>
export function post<T = any, D = any>(
  url: string,
  data?: D,
  config?: RequestConfig<D>,
) {
  return request<T, D>('post', url, data, config)
}

// put overloads
export function put<T = any, D = any>(
  url: string,
  data: D | undefined,
  config: RequestConfig<D> & { unwrapResponse: false },
): Promise<AxiosResponse<R<T>>>
export function put<T = any, D = any>(
  url: string,
  data?: D,
  config?: RequestConfig<D>,
): Promise<T>
export function put<T = any, D = any>(
  url: string,
  data?: D,
  config?: RequestConfig<D>,
) {
  return request<T, D>('put', url, data, config)
}

// delete/remove overloads
export function del<T = any, D = any>(
  url: string,
  config: RequestConfig<D> & { unwrapResponse: false },
): Promise<AxiosResponse<R<T>>>
export function del<T = any, D = any>(
  url: string,
  config?: RequestConfig<D>,
): Promise<T>
export function del<T = any, D = any>(url: string, config?: RequestConfig<D>) {
  return request<T, D>('delete', url, config)
}

export default instance
