import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface RetryOptions {
  /**
   * 最大重试次数
   * @description retries=3 表示初始请求 + 3 次重试 = 共 4 次尝试
   * @default 3
   */
  retries?: number
  /**
   * 重试延迟（毫秒）
   * @description 设置为数字时使用固定延迟，设置时也可启用指数退避
   * @default 1000
   */
  retryDelay?: number
  /**
   * 是否启用指数退避
   * @description 启用后，每次重试延迟会翻倍（delay * 2^retryCount）
   * @default false
   */
  exponentialBackoff?: boolean
  /**
   * 自定义重试判断逻辑
   */
  shouldRetry?: (error: AxiosError) => boolean
}

/**
 * 重试插件
 *
 * 自动重试失败的请求，支持固定延迟和指数退避策略。
 *
 * @since 1.0.0
 */
export class RetryPlugin implements IPlugin {
  name = 'RetryPlugin'
  // Lower priority means it runs earlier in the Error handling stack (reversed).
  // Actually, Manager iterates reversed (Low -> High).
  // So High priority runs LAST in error handling (outermost).
  // We want retry to happen if inner plugins didn't handle it.
  priority = 10

  private instance: AxiosInstance | null = null

  constructor(private options: RetryOptions = { retries: 3, retryDelay: 1000 }) {}

  onInstall(instance: AxiosInstance) {
    this.instance = instance
  }

  private isAxiosError(error: unknown): error is AxiosError {
    return !!(error as AxiosError).isAxiosError
  }

  onResponseError = async (error: unknown) => {
    if (!this.isAxiosError(error)) throw error

    const config = error.config as InternalAxiosRequestConfig & { __retryCount?: number }
    // If no config (network error sometimes?), can't retry easily.
    if (!config || !this.instance) throw error

    // Check custom condition
    const shouldRetry = this.options.shouldRetry ? this.options.shouldRetry(error) : true

    if (!shouldRetry) throw error

    // 使用明确的变量名，避免混淆
    const maxRetries = this.options.retries ?? 3
    const currentRetryCount = config.__retryCount ?? 0

    // 修复：条件应为 < maxRetries，确保重试次数正确
    // retries=3 意味着最多重试 3 次（初始请求 + 3 次重试 = 4 次尝试）
    if (currentRetryCount < maxRetries) {
      config.__retryCount = currentRetryCount + 1

      // 计算延迟：支持指数退避
      let delay = this.options.retryDelay ?? 1000
      if (this.options.exponentialBackoff) {
        delay = delay * Math.pow(2, currentRetryCount)
      }

      if (delay > 0) {
        await new Promise((resolve) => setTimeout(resolve, delay))
      }

      // Retry
      // Note: This triggers the whole chain again.
      return this.instance.request(config)
    }

    throw error
  }
}
