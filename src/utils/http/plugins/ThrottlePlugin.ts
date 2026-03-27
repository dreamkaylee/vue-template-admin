import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 请求节流插件
 *
 * 限制同一 key 的请求在指定时间间隔内只能发起一次。
 * 适用于防止频繁请求同一接口。
 *
 * @since 1.0.0
 */
export class ThrottlePlugin implements IPlugin {
  name = 'ThrottlePlugin'
  priority = 90

  private lastRun = new Map<string, number>()

  /** 缓存过期时间（毫秒），默认 5 分钟 */
  private maxAge: number

  constructor(
    private interval: number = 1000,
    private generateKey?: (config: InternalAxiosRequestConfig) => string
  ) {
    // 默认过期时间为 interval 的 300 倍（5 分钟当 interval=1000ms）
    this.maxAge = interval * 300
  }

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    const key = this.getKey(config)
    const now = Date.now()

    // 清理过期缓存，防止内存泄漏
    this.cleanupExpiredEntries(now)

    const last = this.lastRun.get(key) || 0

    if (now - last < this.interval) {
      throw new Error(`[Throttle] Request throttled: ${key}`)
    }

    this.lastRun.set(key, now)
    return config
  }

  /**
   * 清理过期时间过长的缓存条目
   */
  private cleanupExpiredEntries(now: number): void {
    for (const [key, timestamp] of this.lastRun) {
      if (now - timestamp > this.maxAge) {
        this.lastRun.delete(key)
      }
    }
  }

  private getKey(config: InternalAxiosRequestConfig): string {
    return this.generateKey ? this.generateKey(config) : `${config.method}:${config.url}`
  }
}
