import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 并发请求限制插件
 *
 * 限制同时进行的请求数量，超过限制的请求将进入队列等待。
 * 适用于防止过多并发请求导致的服务器压力或浏览器资源耗尽。
 *
 * @since 1.0.0
 */
export class ConcurrentRequestsPlugin implements IPlugin {
  name = 'ConcurrentRequestsPlugin'
  priority = 50

  private activeCount = 0
  private queue: Array<() => void> = []

  constructor(private limit: number = 5) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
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
}
