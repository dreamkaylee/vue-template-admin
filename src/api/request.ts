/**
 * Axios 请求封装
 *
 * 基于 vue-template-admin 的 axios 插件系统，
 * 提供统一的请求/响应处理、错误处理、token 刷新等功能。
 *
 * @module api/request
 */

import { useAuthStore } from '@/stores/auth'
import { AxiosPluginManager } from '@/utils/http/core/AxiosPluginManager'
import { AdaptiveHeaderPlugin } from '@/utils/http/plugins/AdaptiveHeaderPlugin'
import { AuthRefreshPlugin } from '@/utils/http/plugins/AuthRefreshPlugin'
import { DynamicBaseUrlPlugin } from '@/utils/http/plugins/DynamicBaseUrlPlugin'
import { ErrorHandlerPlugin } from '@/utils/http/plugins/ErrorHandlerPlugin'
import { JwtBearerTokenPlugin } from '@/utils/http/plugins/JwtBearerTokenPlugin'
import { LoadingPlugin } from '@/utils/http/plugins/LoadingPlugin'
import { LoggerPlugin } from '@/utils/http/plugins/LoggerPlugin'
import { ParamNormalizationPlugin } from '@/utils/http/plugins/ParamNormalizationPlugin'
import { RetryPlugin } from '@/utils/http/plugins/RetryPlugin'
import { SessionAuthPlugin } from '@/utils/http/plugins/SessionAuthPlugin'
import { TimeoutPlugin } from '@/utils/http/plugins/TimeoutPlugin'
import type { IPlugin } from '@/utils/http/types'
import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig
} from 'axios'

// ============================================================================
// 类型定义
// ============================================================================

/** API 响应结构 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}

/** 请求配置扩展 */
export interface ApiRequestConfig<D = unknown> extends AxiosRequestConfig<D> {
  /** 是否忽略重复请求取消 */
  ignoreDuplicateCancel?: boolean
  /** 自定义重试次数覆盖 */
  retryCount?: number
  /** 是否跳过错误处理 */
  skipErrorHandler?: boolean
  /** 是否跳过 token 认证 */
  skipAuth?: boolean
  /** 文件上传选项 */
  fileUploadOptions?: {
    enable?: boolean
    fileId?: string
  }
}

/** 请求选项 */
export interface RequestOptions {
  /** 基础 URL */
  baseURL?: string
  /** 超时时间（毫秒） */
  timeout?: number
  /** 启用加载状态 */
  loading?: boolean
  /** 启用错误处理 */
  errorHandler?: boolean
  /** 启用重试 */
  retry?: boolean
  /** 启用日志 */
  logging?: boolean
}

/** Token 刷新回调 */
export type RefreshTokenCallback = () => Promise<string>

/** 错误消息回调 */
export type ErrorMessageCallback = (message: string, error: AxiosError) => void

// ============================================================================
// 默认配置
// ============================================================================

/** 默认错误消息映射 */
const defaultErrorMessages: Record<number, string> = {
  400: '请求参数错误',
  401: '登录已过期，请重新登录',
  403: '没有权限访问该资源',
  404: '请求的资源不存在',
  408: '请求超时，请稍后重试',
  409: '请求冲突，请稍后重试',
  422: '参数校验失败',
  429: '请求过于频繁，请稍后重试',
  500: '服务器繁忙，请稍后重试',
  502: '服务器网关错误',
  503: '服务暂时不可用',
  504: '网关超时，请稍后重试'
}

/** 全局请求实例 */
let globalInstance: AxiosInstance | null = null

// ============================================================================
// 请求类
// ============================================================================

/**
 * API 请求封装类
 *
 * 提供基于 Axios 的统一请求方法，集成了插件系统。
 * 支持配置化、插件化、拦截器等功能。
 *
 * @example
 * ```typescript
 * // 基本用法
 * const request = new Request()
 * const data = await request.get('/api/users')
 *
 * // 带配置
 * const request = new Request({
 *   baseURL: '/api',
 *   loading: true
 * })
 * ```
 */
class Request {
  /** axios 实例 */
  public readonly instance: AxiosInstance

  /** 请求选项 */
  public readonly options: RequestOptions

  constructor(reqOptions: RequestOptions = {}) {
    this.options = reqOptions

    // 创建 axios 实例
    this.instance = axios.create({
      baseURL: this.options.baseURL || '/api',
      timeout: this.options.timeout || 15000,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    // 构建插件并初始化
    const plugins = this.buildPlugins()
    new AxiosPluginManager(this.instance, plugins)
  }

  /**
   * 构建插件列表
   */
  private buildPlugins(): IPlugin[] {
    const plugins: IPlugin[] = []

    // 参数规范化（最早执行）- 无条件启用
    plugins.push(new ParamNormalizationPlugin())

    // 动态 baseURL
    plugins.push(new DynamicBaseUrlPlugin(() => this.options.baseURL || '/api'))

    // 适应性请求头（添加客户端信息等）
    plugins.push(
      new AdaptiveHeaderPlugin(
        () => ({
          'X-Client-Version': import.meta.env.VITE_APP_VERSION || '1.0.0',
          'X-Request-Time': new Date().toISOString()
        }),
        ['POST', 'PUT', 'PATCH']
      )
    )

    // 会话认证（CSRF）
    const sessionAuth = new SessionAuthPlugin({
      csrfMode: 'header',
      withCredentials: true,
      tokenHeaderName: 'X-CSRF-TOKEN',
      tokenParameterName: '_csrf',
      excludedMethods: ['GET', 'HEAD', 'OPTIONS', 'TRACE']
    })
    plugins.push(sessionAuth)

    // JWT Token
    const jwtPlugin = new JwtBearerTokenPlugin(
      () => localStorage.getItem('access_token') || '',
      ['/auth/login', '/auth/register', '/public/']
    )
    plugins.push(jwtPlugin)

    // 加载状态
    if (this.options.loading !== false) {
      plugins.push(
        new LoadingPlugin({
          onShow: () => {
            document.body.classList.add('is-loading')
          },
          onHide: () => {
            document.body.classList.remove('is-loading')
          },
          delay: 200
        })
      )
    }

    // 错误处理
    if (this.options.errorHandler !== false) {
      plugins.push(
        new ErrorHandlerPlugin({
          messages: defaultErrorMessages,
          serverErrorMessage: '服务器繁忙，请稍后重试',
          unknownErrorMessage: '网络错误，请检查网络连接',
          onMessage: (message) => {
            console.error('[API Error]', message)
          }
        })
      )
    }

    // 超时设置
    plugins.push(new TimeoutPlugin(this.options.timeout || 15000))

    // 重试机制
    if (this.options.retry !== false) {
      plugins.push(
        new RetryPlugin({
          retries: 3,
          exponentialBackoff: true,
          shouldRetry: (error) => {
            // 只在网络错误或 5xx 错误时重试
            const status = error.response?.status
            return !status || status >= 500 || status === 408
          }
        })
      )
    }

    // Token 刷新
    plugins.push(
      new AuthRefreshPlugin({
        requestRefresh: async (error) => {
          const originalRequest = error.config as InternalAxiosRequestConfig & {
            _refreshToken?: boolean
          }

          // 防止刷新请求本身被拦截
          if (originalRequest._refreshToken) {
            throw error
          }
          originalRequest._refreshToken = true

          // 调用刷新接口（使用独立的 axios 实例避免插件拦截）
          // 为刷新请求配置 baseURL 与 超时，以确保与主实例一致的访问域以及防抖
          const axiosForRefresh = axios.create({
            baseURL: this.options.baseURL || '/api',
            timeout: 5000
          })
          const refreshConfig = {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('refresh_token')}`
            }
          } as AxiosRequestConfig
          const response = await axiosForRefresh.post('/auth/refresh', {}, refreshConfig)

          const newToken = response.data.token
          localStorage.setItem('access_token', newToken)

          return newToken
        },
        attachTokenToRequest: (config, token) => {
          config.headers['Authorization'] = `Bearer ${token}`
        },
        statusCodes: [401],
        onSuccess: () => {
          console.log('Token 刷新成功')
        },
        onFailure: () => {
          // 刷新失败，清理 Pinia store 及本地 token，并跳转登录
          const authStore = useAuthStore()
          authStore.resetAuth()
          window.location.href = '/login'
        }
      })
    )

    // 日志
    if (this.options.logging !== false) {
      plugins.push(
        new LoggerPlugin({
          showRequest: import.meta.env.DEV,
          showResponse: import.meta.env.DEV,
          showError: true,
          customLogger: (message, data) => {
            if (message.includes('[Error]')) {
              console.error(message, data)
            } else {
              console.log(message, data)
            }
          }
        })
      )
    }

    return plugins
  }

  // ============================================================================
  // 请求方法
  // ============================================================================

  /**
   * 发送请求
   * 自动处理 API 响应格式，提取 data 字段
   */
  async request<T = unknown>(config: ApiRequestConfig): Promise<T> {
    const response = await this.instance.request<ApiResponse<T>>(config)

    // 验证响应格式
    if (this.isApiResponse(response.data)) {
      // 标准 API 响应：返回 data 字段
      return response.data.data as T
    }

    // 非标准响应：直接返回整个响应数据
    return response.data as unknown as T
  }

  /**
   * 检查是否为标准 API 响应格式
   */
  private isApiResponse(data: unknown): data is ApiResponse<unknown> {
    return data !== null && typeof data === 'object' && 'code' in data && 'data' in data
  }

  /**
   * GET 请求
   */
  async get<T = unknown>(url: string, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'GET', url, ...config })
  }

  /**
   * POST 请求
   */
  async post<T = unknown>(url: string, data?: unknown, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'POST', url, data, ...config })
  }

  /**
   * PUT 请求
   */
  async put<T = unknown>(url: string, data?: unknown, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'PUT', url, data, ...config })
  }

  /**
   * PATCH 请求
   */
  async patch<T = unknown>(url: string, data?: unknown, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'PATCH', url, data, ...config })
  }

  /**
   * DELETE 请求
   */
  async delete<T = unknown>(url: string, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'DELETE', url, ...config })
  }

  /**
   * HEAD 请求
   */
  async head<T = unknown>(url: string, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'HEAD', url, ...config })
  }

  /**
   * OPTIONS 请求
   */
  async requestOptions<T = unknown>(url: string, config?: ApiRequestConfig): Promise<T> {
    return this.request({ method: 'OPTIONS', url, ...config })
  }

  // ============================================================================
  // 文件上传
  // ============================================================================

  /**
   * 文件上传
   *
   * @param url 上传地址
   * @param file 文件对象
   * @param onProgress 上传进度回调
   */
  async uploadFile<T = unknown>(
    url: string,
    file: File,
    onProgress?: (percent: number, loaded: number, total: number) => void
  ): Promise<T> {
    const formData = new FormData()
    formData.append('file', file)

    return this.request({
      method: 'POST',
      url,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          const percent = event.loaded / event.total
          onProgress(percent, event.loaded, event.total)
        }
      }
    })
  }

  /**
   * 带进度的大文件分片上传
   *
   * @param url 上传地址
   * @param file 文件对象
   * @param options 上传选项
   */
  async uploadChunked<T = unknown>(
    url: string,
    file: File,
    options: {
      chunkSize?: number
      onProgress?: (percent: number, loaded: number, total: number) => void
      onHashProgress?: (percent: number) => void
      fileId?: string
    } = {}
  ): Promise<T> {
    const { fileId } = options

    return this.post(url, file, {
      fileUploadOptions: {
        enable: true,
        fileId
      }
    } as ApiRequestConfig)
  }

  // ============================================================================
  // 下载
  // ============================================================================

  /**
   * 下载文件
   *
   * @param url 下载地址
   * @param filename 文件名
   */
  async download(url: string, filename?: string): Promise<void> {
    try {
      const response = await this.instance.get(url, {
        responseType: 'blob'
      })

      const blob = response.data as Blob
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename || this.getFilenameFromHeader(response.headers)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error('文件下载失败:', error)
      throw error
    }
  }

  /**
   * 从响应头获取文件名
   */
  private getFilenameFromHeader(headers: unknown): string {
    const disposition = (headers as Record<string, string>)?.['content-disposition']
    if (disposition) {
      const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      if (match && match[1]) {
        return decodeURIComponent(match[1].replace(/['"]/g, ''))
      }
    }
    return 'download.bin'
  }

  // ============================================================================
  // 静态方法（创建默认实例）
  // ============================================================================

  /**
   * 创建请求实例（带默认值）
   */
  static create(requestOptions?: RequestOptions): Request {
    return new Request(requestOptions)
  }

  /**
   * 获取全局请求实例
   */
  static getInstance(): AxiosInstance {
    if (!globalInstance) {
      const req = new Request()
      globalInstance = req.instance
    }
    return globalInstance
  }
}

// ============================================================================
// 导出
// ============================================================================

/** 默认请求实例 */
export const request = Request.create()

/** 导出 Request 类 */
export { Request }

// ============================================================================
// 便捷方法
// ============================================================================

/**
 * 创建自定义配置的请求实例
 */
export function createRequest(reqOptions: RequestOptions): Request {
  return new Request(reqOptions)
}

/**
 * 创建带认证的请求实例
 */
export function createAuthRequest(baseURL: string, token: string): Request {
  localStorage.setItem('access_token', token)
  return new Request({ baseURL })
}

/**
 * 创建请求实例（用于文件上传等特殊场景）
 */
export function createUploadRequest(): Request {
  return new Request({
    baseURL: '/api',
    loading: true,
    errorHandler: true,
    retry: false
  })
}

/** 导出默认请求实例 */
export default request
