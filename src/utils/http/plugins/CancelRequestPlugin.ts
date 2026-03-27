import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface CancelRequestOptions {
  /**
   * 取消请求时的提示消息
   * @default 'Request cancelled manually'
   */
  message?: string
  /**
   * 是否自动清理已取消的请求
   * @default true
   */
  autoCleanup?: boolean
  /**
   * 自定义 key 生成函数
   */
  generateKey?: (config: InternalAxiosRequestConfig) => string
}

/**
 * 主动请求取消插件
 *
 * 提供主动取消单个请求或所有请求的能力。
 * 支持按 key 取消特定请求，或取消所有正在进行的请求。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const cancelPlugin = new CancelRequestPlugin({
 *   message: 'Request cancelled by user',
 *   autoCleanup: true
 * })
 *
 * // 取消特定请求
 * cancelPlugin.cancel('GET:/api/users')
 *
 * // 取消所有请求
 * cancelPlugin.cancelAll()
 *
 * // 获取当前待处理的请求
 * const pending = cancelPlugin.getPendingRequests()
 * ```
 */
export class CancelRequestPlugin implements IPlugin {
  name = 'CancelRequestPlugin'
  priority = 0 // 最高优先级，确保最先执行

  private pendingRequests = new Map<string, AbortController>()
  private options: Required<CancelRequestOptions>

  constructor(private userOptions: CancelRequestOptions = {}) {
    this.options = {
      message: userOptions.message || 'Request cancelled manually',
      autoCleanup: userOptions.autoCleanup ?? true,
      generateKey: userOptions.generateKey || this.defaultGenerateKey
    }
  }

  /**
   * 取消指定 key 的请求
   * @param key 请求标识 key
   * @param message 自定义取消消息
   */
  cancel(key: string, message?: string): void {
    const controller = this.pendingRequests.get(key)
    if (controller) {
      controller.abort(message || this.options.message)
      if (this.options.autoCleanup) {
        this.pendingRequests.delete(key)
      }
    }
  }

  /**
   * 取消所有正在进行的请求
   * @param message 自定义取消消息
   */
  cancelAll(message?: string): void {
    this.pendingRequests.forEach((controller) => {
      controller.abort(message || this.options.message)
    })
    this.pendingRequests.clear()
  }

  /**
   * 获取当前待处理请求的 key 列表
   */
  getPendingRequests(): string[] {
    return Array.from(this.pendingRequests.keys())
  }

  /**
   * 检查指定 key 的请求是否正在进行
   */
  isPending(key: string): boolean {
    return this.pendingRequests.has(key)
  }

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    const key = this.options.generateKey(config)

    // 创建 AbortController 并关联到 config
    const controller = new AbortController()
    config.signal = controller.signal

    this.pendingRequests.set(key, controller)

    return config
  }

  afterResponse = (response: AxiosResponse) => {
    const key = this.options.generateKey(response.config as InternalAxiosRequestConfig)
    this.pendingRequests.delete(key)
    return response
  }

  onResponseError = (error: unknown) => {
    const err = error as { config?: InternalAxiosRequestConfig }
    if (err.config) {
      const key = this.options.generateKey(err.config)
      this.pendingRequests.delete(key)
    }
    throw error
  }

  /**
   * 默认的 key 生成函数
   */
  private defaultGenerateKey(config: InternalAxiosRequestConfig): string {
    return `${config.method?.toUpperCase()}:${config.url}`
  }
}
