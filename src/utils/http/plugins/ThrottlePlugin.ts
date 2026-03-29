import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 请求节流插件
 *
 * 限制同一 key 的请求在指定时间间隔内只能发起一次。
 * 适用于防止频繁请求同一接口。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * // 默认配置：间隔 1 秒，缓存过期时间 5 分钟
 * const plugin = new ThrottlePlugin()
 *
 * // 自定义间隔时间
 * const plugin = new ThrottlePlugin(2000) // 2 秒间隔
 *
 * // 自定义 key 生成函数
 * const plugin = new ThrottlePlugin(1000, (config) => `${config.method}:${config.url}:${JSON.stringify(config.params)}`)
 * ```
 */
export class ThrottlePlugin implements IPlugin {
  name = 'ThrottlePlugin'
  priority = 90

  private lastRun = new Map<string, number>()

  /** 缓存过期时间（毫秒），默认 5 分钟 */
  private maxAge: number

  /** 定期清理定时器 */
  private cleanupTimer: ReturnType<typeof setInterval> | null = null

  /**
   * @param interval 节流间隔时间（毫秒），默认 1000ms
   * @param generateKey 自定义 key 生成函数
   */
  constructor(
    private interval: number = 1000,
    private generateKey?: (config: InternalAxiosRequestConfig) => string
  ) {
    // 默认过期时间为 interval 的 300 倍（5 分钟当 interval=1000ms）
    this.maxAge = interval * 300
    // 启动定期清理
    this.startCleanupTimer()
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

  /**
   * 启动定期清理定时器
   * 每隔 maxAge/2 时间清理一次过期条目
   */
  private startCleanupTimer(): void {
    // 清理间隔为 maxAge 的一半，但最少 30 秒
    const cleanupInterval = Math.max(this.maxAge / 2, 30000)
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpiredEntries(Date.now())
    }, cleanupInterval)
  }

  /**
   * 停止定期清理定时器
   * 在插件销毁时调用，防止内存泄漏
   */
  public destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
    }
    this.lastRun.clear()
  }

  /**
   * 获取请求的唯一标识 key
   */
  private getKey(config: InternalAxiosRequestConfig): string {
    return this.generateKey ? this.generateKey(config) : `${config.method}:${config.url}`
  }
}
