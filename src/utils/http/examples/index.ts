/**
 * Axios 插件系统示例代码
 *
 * 本文件展示所有内置插件的基本用法和高级用法。
 * 每个示例都是完整的代码片段，可以直接复制使用。
 *
 * @module axios-plugins/examples
 */

import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'
import { AxiosPluginManager } from '../core/AxiosPluginManager'
import type { IPlugin } from '../types'
import { SessionAuthPlugin } from '../plugins/SessionAuthPlugin'
import { JwtBearerTokenPlugin } from '../plugins/JwtBearerTokenPlugin'
import { ErrorHandlerPlugin } from '../plugins/ErrorHandlerPlugin'
import { AuthRefreshPlugin } from '../plugins/AuthRefreshPlugin'
import { LoadingPlugin } from '../plugins/LoadingPlugin'
import { RetryPlugin } from '../plugins/RetryPlugin'
import { DebouncePlugin } from '../plugins/DebouncePlugin'
import { ThrottlePlugin } from '../plugins/ThrottlePlugin'
import { CancelRequestPlugin } from '../plugins/CancelRequestPlugin'
import { DynamicBaseUrlPlugin } from '../plugins/DynamicBaseUrlPlugin'
import { LoggerPlugin } from '../plugins/LoggerPlugin'
import { TimeoutPlugin } from '../plugins/TimeoutPlugin'
import { ParamNormalizationPlugin } from '../plugins/ParamNormalizationPlugin'

/** 创建 axios 实例 */
const createAxiosInstance = (plugins: IPlugin[]) => {
  const instance = axios.create({ baseURL: '/api', timeout: 10000 })
  new AxiosPluginManager(instance, plugins)
  return instance
}

// ============================================================================
// 示例 1: SessionAuthPlugin - Session 认证
// ============================================================================

/**
 * SessionAuthPlugin 示例
 * 基于 session 的认证，支持 CSRF 保护
 */
export function exampleSessionAuth() {
  const sessionAuth = new SessionAuthPlugin({
    csrfMode: 'header',
    tokenHeaderName: 'X-CSRF-TOKEN',
    withCredentials: true
  })
  return createAxiosInstance([sessionAuth])
}

// ============================================================================
// 示例 2: JwtBearerTokenPlugin - JWT Token 认证
// ============================================================================

/**
 * JwtBearerTokenPlugin 示例
 * 自动为请求添加 Bearer Token
 */
export function exampleJwtBearerToken() {
  const jwtPlugin = new JwtBearerTokenPlugin(
    (_config: InternalAxiosRequestConfig) => localStorage.getItem('access_token'),
    ['/public/', '/auth/login']
  )
  return createAxiosInstance([jwtPlugin])
}

// ============================================================================
// 示例 3: ErrorHandlerPlugin - 错误处理
// ============================================================================

/**
 * ErrorHandlerPlugin 示例
 * 统一处理 HTTP 错误和网络错误
 */
export function exampleErrorHandler() {
  const errorHandler = new ErrorHandlerPlugin({
    messages: { 400: '请求参数错误', 401: '请重新登录' },
    onMessage: (message: string) => console.error('错误:', message)
  })
  return createAxiosInstance([errorHandler])
}

// ============================================================================
// 示例 4: AuthRefreshPlugin - Token 自动刷新
// ============================================================================

/**
 * AuthRefreshPlugin 示例
 * 自动处理 token 刷新，解决 401 并发问题
 */
export function exampleAuthRefresh() {
  const authRefresh = new AuthRefreshPlugin({
    requestRefresh: async (_error: AxiosError) => {
      const response = await axios.post('/auth/refresh')
      return response.data.token
    },
    attachTokenToRequest: (config: InternalAxiosRequestConfig, token: unknown) => {
      config.headers['Authorization'] = `Bearer ${token}`
    }
  })
  return createAxiosInstance([authRefresh])
}

// ============================================================================
// 示例 5: LoadingPlugin - 加载状态
// ============================================================================

/**
 * LoadingPlugin 示例
 * 自动管理加载状态
 */
export function exampleLoading() {
  const loadingPlugin = new LoadingPlugin({
    onShow: () => console.log('🔄 开始加载'),
    onHide: () => console.log('✅ 加载完成'),
    delay: 200
  })
  return createAxiosInstance([loadingPlugin])
}

// ============================================================================
// 示例 6: RetryPlugin - 重试机制
// ============================================================================

/**
 * RetryPlugin 示例
 * 自动重试失败的请求，支持指数退避
 */
export function exampleRetry() {
  const retryPlugin = new RetryPlugin({
    retries: 3,
    exponentialBackoff: true,
    shouldRetry: (error: AxiosError) => !error.response || error.response.status >= 500
  })
  return createAxiosInstance([retryPlugin])
}

// ============================================================================
// 示例 7: DebouncePlugin - 防抖请求
// ============================================================================

/**
 * DebouncePlugin 示例
 * 防止频繁请求，取消重复请求
 */
export function exampleDebounce() {
  const debouncePlugin = new DebouncePlugin(300, (config: InternalAxiosRequestConfig) => {
    return `${config.method}:${config.url}`
  })
  return createAxiosInstance([debouncePlugin])
}

// ============================================================================
// 示例 8: ThrottlePlugin - 节流请求
// ============================================================================

/**
 * ThrottlePlugin 示例
 * 限制请求频率
 */
export function exampleThrottle() {
  const throttlePlugin = new ThrottlePlugin(1000, (config: InternalAxiosRequestConfig) => {
    return config.url || ''
  })
  return createAxiosInstance([throttlePlugin])
}

// ============================================================================
// 示例 9: CancelRequestPlugin - 取消请求
// ============================================================================

/**
 * CancelRequestPlugin 示例
 * 主动取消进行中的请求
 *
 * @example
 * ```typescript
 * const cancelPlugin = new CancelRequestPlugin()
 * const instance = exampleCancelRequest() // 获取实例
 * instance.get('/api/data') // 发起请求
 * cancelPlugin.cancel('GET:/api/data') // 取消请求
 * ```
 */
export function exampleCancelRequest() {
  const cancelPlugin = new CancelRequestPlugin({
    message: '请求被用户取消'
  })
  return createAxiosInstance([cancelPlugin])
}

// ============================================================================
// 示例 10: DynamicBaseUrlPlugin - 动态基础 URL
// ============================================================================

/**
 * DynamicBaseUrlPlugin 示例
 * 根据环境动态切换 API 地址
 */
export function exampleDynamicBaseUrl() {
  const baseUrlPlugin = new DynamicBaseUrlPlugin((_config: InternalAxiosRequestConfig): string => {
    const env = 'prod'
    const urls: Record<string, string> = {
      dev: 'https://dev-api.example.com',
      test: 'https://test-api.example.com',
      prod: 'https://api.example.com'
    }
    return urls[env] || urls.prod || ''
  })
  return createAxiosInstance([baseUrlPlugin])
}

// ============================================================================
// 完整示例: 使用所有核心插件
// ============================================================================

// ============================================================================
// 完整示例: 使用所有核心插件
// ============================================================================

/**
 * 完整示例：使用所有核心插件
 * 包含认证、错误处理、加载状态、重试、日志等功能
 */
export function exampleFullConfig() {
  const plugins: IPlugin[] = [
    // 认证
    new SessionAuthPlugin({ withCredentials: true }),
    new JwtBearerTokenPlugin((_config) => localStorage.getItem('token'), ['/public/']),
    new AuthRefreshPlugin({
      requestRefresh: async () => {
        const res = await axios.post('/auth/refresh')
        return res.data.token
      },
      attachTokenToRequest: (config, token) => {
        config.headers['Authorization'] = `Bearer ${token}`
      }
    }),

    // 错误处理
    new ErrorHandlerPlugin({
      messages: { 400: '参数错误', 401: '请登录', 500: '服务器错误' },
      onMessage: (msg) => console.error(msg)
    }),

    // 加载状态
    new LoadingPlugin({
      onShow: () => console.log('加载中...'),
      onHide: () => console.log('完成')
    }),

    // 重试
    new RetryPlugin({ retries: 3, exponentialBackoff: true }),

    // 日志
    new LoggerPlugin(),

    // 超时
    new TimeoutPlugin(15000),

    // 参数规范化
    new ParamNormalizationPlugin()
  ]

  return createAxiosInstance(plugins)
}

// ============================================================================
// 导出
// ============================================================================

export default {
  exampleSessionAuth,
  exampleJwtBearerToken,
  exampleErrorHandler,
  exampleAuthRefresh,
  exampleLoading,
  exampleRetry,
  exampleDebounce,
  exampleThrottle,
  exampleCancelRequest,
  exampleDynamicBaseUrl,
  exampleFullConfig
}
