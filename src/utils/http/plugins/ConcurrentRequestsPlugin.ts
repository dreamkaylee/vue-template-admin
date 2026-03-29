import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 并发请求限制配置选项
 */
export interface ConcurrentRequestsOptions {
  /**
   * 最大并发数
   * @default 5
   */
  limit?: number
  /**
   * 最大队列长度，超出时拒绝请求
   * @default limit * 10
   */
  maxQueueSize?: number
}

/**
 * 并发请求限制插件
 *
 * 限制同时进行的请求数量，超过限制的请求将进入队列等待。
 * 适用于防止过多并发请求导致的服务器压力或浏览器资源耗尽。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * // 使用默认配置（最大并发 5，最大队列 50）
 * const plugin = new ConcurrentRequestsPlugin()
 *
 * // 自定义配置
 * const plugin = new ConcurrentRequestsPlugin({
 *   limit: 10,
 *   maxQueueSize: 100
 * })
 *
 * // 兼容旧版写法
 * const plugin = new ConcurrentRequestsPlugin(3)
 * ```
 */
export class ConcurrentRequestsPlugin implements IPlugin {
  name = 'ConcurrentRequestsPlugin'
  priority = 50

  private activeCount = 0
  private queue: Array<() => void> = []
  private limit: number
  private maxQueueSize: number

  /**
   * @param options 配置选项或最大并发数（兼容旧版）
   */
  constructor(options: ConcurrentRequestsOptions | number = {}) {
    if (typeof options === 'number') {
      // 兼容旧版构造函数
      this.limit = options
      this.maxQueueSize = options * 10
    } else {
      this.limit = options.limit ?? 5
      this.maxQueueSize = options.maxQueueSize ?? this.limit * 10
    }
  }

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    // 检查队列是否已满
    if (this.queue.length >= this.maxQueueSize) {
      const error = new Error(
        `[ConcurrentRequests] Request queue overflow. Max queue size (${this.maxQueueSize}) exceeded.`
      )
      error.name = 'QueueOverflowError'
      throw error
    }

    // 如果当前活跃请求数达到限制，加入队列等待
    if (this.activeCount >= this.limit) {
      await new Promise<void>((resolve) => {
        // 将 resolve 包装为函数，在 release 时调用
        this.queue.push(resolve)
      })
    }
    this.activeCount++
    return config
  }

  afterResponse = (response: AxiosResponse) => {
    this.release()
    return response
  }

  onResponseError = (error: unknown) => {
    this.release()
    throw error
  }

  /**
   * 释放一个请求槽位，从队列中取出下一个等待者
   */
  private release() {
    this.activeCount--
    if (this.queue.length > 0) {
      // 取出队首的 resolve 函数并调用
      const next = this.queue.shift()
      if (next) next()
    }
  }

  /**
   * 获取当前状态信息
   */
  public getStatus() {
    return {
      activeCount: this.activeCount,
      queueLength: this.queue.length,
      limit: this.limit,
      maxQueueSize: this.maxQueueSize
    }
  }
}
