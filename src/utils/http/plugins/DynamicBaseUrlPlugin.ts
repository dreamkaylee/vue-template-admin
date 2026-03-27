import type { IPlugin } from '../types'
import type { InternalAxiosRequestConfig } from 'axios'

/**
 * 基础 URL 解析器类型
 * @param config axios 请求配置
 * @returns 基础 URL 字符串，或 promise 形式的 URL
 */
export type BaseUrlResolver = (config: InternalAxiosRequestConfig) => string | Promise<string>

/**
 * 动态基础 URL 插件
 *
 * 支持根据请求配置动态解析 baseURL，实现不同环境或端点之间的无缝切换。
 * 适用于多租户系统、分环境配置、动态 API 路由等场景。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const baseUrlPlugin = new DynamicBaseUrlPlugin((config) => {
 *   // 根据环境变量动态返回 baseURL
 *   const env = import.meta.env.VITE_API_ENV
 *   const baseUrls = {
 *   dev: 'https://dev-api.example.com',
 *   test: 'https://test-api.example.com',
 *   prod: 'https://api.example.com'
 *   }
 *   return baseUrls[env] || baseUrls.prod
 * })
 * ```
 */
export class DynamicBaseUrlPlugin implements IPlugin {
  name = 'DynamicBaseUrlPlugin'
  priority = 1000 // 极高优先级，确保在其他插件修改 URL 前生效

  /**
   * @param resolver 基础 URL 解析器函数
   */
  constructor(private resolver: BaseUrlResolver) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    const resolvedBaseUrl = await this.resolver(config)
    if (resolvedBaseUrl) {
      config.baseURL = resolvedBaseUrl
    }
    return config
  }
}
