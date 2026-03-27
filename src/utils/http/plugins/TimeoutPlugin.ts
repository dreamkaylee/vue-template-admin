import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 请求超时插件
 *
 * 为请求设置默认超时时间，避免请求无限等待。
 * 只对未设置超时的请求生效。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * // 设置 10 秒超时
 * const timeoutPlugin = new TimeoutPlugin(10000)
 *
 * // 设置 30 秒超时
 * const longTimeout = new TimeoutPlugin(30000)
 * ```
 */
export class TimeoutPlugin implements IPlugin {
  name = 'TimeoutPlugin'
  priority = 100

  /**
   * @param timeout 超时时间（毫秒），默认 10000ms
   */
  constructor(private timeout: number = 10000) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    if (config.timeout === undefined || config.timeout === 0) {
      config.timeout = this.timeout
    }
    return config
  }
}
