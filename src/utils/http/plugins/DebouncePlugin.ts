import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 待处理请求接口
 */
interface PendingRequest {
  resolve: (value: InternalAxiosRequestConfig) => void
  reject: (reason?: unknown) => void
  timerId: ReturnType<typeof setTimeout>
}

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
   * 等待队列，用于存储待处理请求
   */
  private pendingRequests = new Map<string, PendingRequest>()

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
        // 清除旧的超时定时器
        clearTimeout(existing.timerId)
        // 拒绝旧请求
        existing.reject(new Error(`[Debounce] Request cancelled by new request: ${key}`))
        this.pendingRequests.delete(key)
      }

      // 设置新的定时器
      const timerId = setTimeout(() => {
        const current = this.pendingRequests.get(key)
        // 确保是当前请求才 resolve
        if (current && current.timerId === timerId) {
          this.pendingRequests.delete(key)
          resolve(config)
        }
      }, this.delay)

      // 存储请求信息，包括 timerId 用于取消
      this.pendingRequests.set(key, { resolve, reject, timerId })
    })
  }

  /**
   * 清理所有待处理请求
   * 用于组件卸载或插件销毁时调用
   */
  public destroy(): void {
    this.pendingRequests.forEach((request) => {
      clearTimeout(request.timerId)
      request.reject(new Error('[Debounce] Plugin destroyed'))
    })
    this.pendingRequests.clear()
  }

  /**
   * 获取请求的唯一标识 key
   */
  private getKey(config: InternalAxiosRequestConfig): string {
    return this.generateKey ? this.generateKey(config) : `${config.method}:${config.url}`
  }
}
