import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 防抖请求插件
 *
 * 防止在短时间内重复发起相同请求，只执行最后一次请求。
 * 适用于搜索框输入、按钮防抖等场景。
 *
 * @description 当前实现为"立即执行最新请求，取消之前的请求"的防抖模式
 * @since 1.0.0
 */
export class DebouncePlugin implements IPlugin {
  name = 'DebouncePlugin'
  priority = 90

  /**
   * 等待队列，用于存储被取消的请求的 reject 函数
   */
  private pendingRequests = new Map<
    string,
    { resolve: (value: InternalAxiosRequestConfig) => void; reject: (reason?: unknown) => void }
  >()

  constructor(
    private delay: number = 300,
    private generateKey?: (config: InternalAxiosRequestConfig) => string
  ) {}

  beforeRequest = (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    return new Promise((resolve, reject) => {
      const key = this.getKey(config)

      // 如果已有相同 key 的待处理请求，取消它
      const existing = this.pendingRequests.get(key)
      if (existing) {
        existing.reject(new Error(`[Debounce] Request cancelled by new request: ${key}`))
        this.pendingRequests.delete(key)
      }

      // 立即执行当前请求，不延迟
      this.pendingRequests.set(key, { resolve, reject })

      // 设置超时清理，防止 Promise 泄漏
      setTimeout(() => {
        if (this.pendingRequests.has(key)) {
          this.pendingRequests.delete(key)
          resolve(config) // 超时后仍然解析，保证请求发出
        }
      }, this.delay)
    })
  }

  private getKey(config: InternalAxiosRequestConfig): string {
    return this.generateKey ? this.generateKey(config) : `${config.method}:${config.url}`
  }
}
