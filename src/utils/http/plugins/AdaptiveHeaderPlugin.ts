import type { InternalAxiosRequestConfig, Method } from 'axios'
import type { IPlugin } from '../types'

/**
 * 请求头解析器类型
 * @param config axios 请求配置
 * @returns 请求头对象，或 promis 形式的请求头对象
 */
export type HeaderResolver = (
  config: InternalAxiosRequestConfig
) => Record<string, string> | Promise<Record<string, string>>

/**
 * 自适应请求头插件
 *
 * 根据请求方法、配置等动态添加请求头。
 * 适用于需要根据不同请求动态设置自定义请求头的场景，
 * 如 API 版本控制、租户标识、区域设置等。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const headerPlugin = new AdaptiveHeaderPlugin(
 *   // 动态解析请求头
 *   async (config) => ({
 *     'X-API-Version': 'v2',
 *     'X-Tenant-ID': getTenantId()
 *   }),
 *   // 可选：仅对特定方法生效
 *   ['POST', 'PUT', 'PATCH']
 * )
 * ```
 */
export class AdaptiveHeaderPlugin implements IPlugin {
  name = 'AdaptiveHeaderPlugin'
  priority = 900

  /**
   * @param resolver 请求头解析器
   * @param methods 可选：指定需要添加请求头的 HTTP 方法列表
   */
  constructor(
    private resolver: HeaderResolver,
    private methods?: Method[] | string[]
  ) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    // 如果指定了方法列表，则仅在匹配时执行
    if (this.methods && this.methods.length > 0) {
      const currentMethod = config.method?.toLowerCase()
      const isMatch = this.methods.some((m) => m.toLowerCase() === currentMethod)
      if (!isMatch) return config
    }

    const headers = await this.resolver(config)
    if (headers) {
      config.headers = config.headers || {}
      Object.assign(config.headers, headers)
    }
    return config
  }
}
