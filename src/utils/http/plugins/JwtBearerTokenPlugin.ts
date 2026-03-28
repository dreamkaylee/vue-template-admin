import type { IPlugin } from '../types'
import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'

/**
 * Token 解析器类型
 * @param config axios 请求配置
 * @returns token 字符串，或 promise 形式的 token
 */
export type TokenResolver = (
  config: InternalAxiosRequestConfig
) => string | null | undefined | Promise<string | null | undefined>

// ApiRequestConfig extends AxiosRequestConfig with optional skipAuth flag
export interface ApiRequestConfig<D = unknown> extends AxiosRequestConfig<D> {
  skipAuth?: boolean
}

/**
 * JWT Bearer 令牌插件
 *
 * 自动为请求添加 Authorization: Bearer <token> 头。
 * 支持从本地存储、Cookie 或自定义逻辑获取 token。
 * 可配置排除列表，某些接口不需要 token。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const jwtPlugin = new JwtBearerTokenPlugin(
 *   // 从 localStorage 获取 token
 *   (config) => localStorage.getItem('access_token'),
 *   // 排除列表：这些路由不需要 token
 *   ['/public/', '/auth/login']
 * )
 * ```
 */
export class JwtBearerTokenPlugin implements IPlugin {
  name = 'JwtBearerTokenPlugin'
  priority = 850 // 在 AdaptiveHeader 之后，确保认证信息准确

  /**
   * @param tokenResolver token 解析器函数
   * @param excludeRoutes 排除的路由列表，支持字符串匹配和正则表达式
   */
  constructor(
    private tokenResolver: TokenResolver,
    private excludeRoutes: (string | RegExp)[] = []
  ) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    // 1) 先检查 skipAuth，若为 true 则跳过 token 注入
    const requestConfig = config as ApiRequestConfig
    if (requestConfig.skipAuth === true) {
      return config
    }

    const url = config.url || ''

    // 检查是否在排除路由列表中
    const isExcluded = this.excludeRoutes.some((route) => {
      if (typeof route === 'string') return url.includes(route)
      return route.test(url)
    })

    if (isExcluded) return config

    const token = await this.tokenResolver(config)
    if (token) {
      config.headers = config.headers || {}
      config.headers['Authorization'] = `Bearer ${token}`
    }

    return config
  }
}
