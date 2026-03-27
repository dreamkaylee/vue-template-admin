import type { IPlugin } from '../types'
import type { InternalAxiosRequestConfig } from 'axios'

export type TokenResolver = (
  config: InternalAxiosRequestConfig,
) => string | null | undefined | Promise<string | null | undefined>

/**
 * JWT Bearer 令牌集成插件
 * 自动为请求添加 Authorization: Bearer <token>
 */
export class JwtBearerTokenPlugin implements IPlugin {
  name = 'JwtBearerTokenPlugin'
  priority = 850 // 在 AdaptiveHeader 之后，确保认证信息准确

  constructor(
    private tokenResolver: TokenResolver,
    private excludeRoutes: (string | RegExp)[] = [],
  ) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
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
