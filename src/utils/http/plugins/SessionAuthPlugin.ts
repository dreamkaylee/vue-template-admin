import type { AxiosResponse, InternalAxiosRequestConfig, Method } from 'axios'
import type { IPlugin } from '../types'

/**
 * CSRF 模式类型
 * - header: 在请求头中发送 token
 * - parameter: 在请求参数中发送 token
 * - both: 同时在请求头和参数中发送 token
 */
export type CsrfMode = 'header' | 'parameter' | 'both'

export interface SessionAuthPluginConfig {
  /**
   * CSRF 保护模式
   * - 'header': 在请求头中发送 token（默认）
   * - 'parameter': 在请求参数中发送 token
   * - 'both': 同时在请求头和参数中发送 token
   */
  csrfMode?: CsrfMode

  /**
   * CSRF token 请求头名称
   * @default 'X-CSRF-TOKEN'
   */
  tokenHeaderName?: string

  /**
   * CSRF token 参数名称
   * @default '_csrf'
   */
  tokenParameterName?: string

  /**
   * 从 CSRF 保护中排除的 HTTP 方法
   * @default ['GET', 'HEAD', 'OPTIONS', 'TRACE']
   */
  excludedMethods?: string[]

  /**
   * CSRF token 或获取 token 的函数
   * 如果未提供，插件会尝试从 'XSRF-TOKEN' cookie 或内部缓存读取
   */
  csrfToken?: string | (() => string | null)

  /**
   * 是否启用 withCredentials 用于跨站点请求
   * @default true
   */
  withCredentials?: boolean
}

/**
 * Session 认证插件
 *
 * 基于 session 的认证插件，用于处理 CSRF 保护。
 * 支持从 cookie、配置或响应头中获取 CSRF token。
 * 区别于 token 刷新插件，session 过期后不会自动刷新。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const sessionAuth = new SessionAuthPlugin({
 *   csrfMode: 'header',
 *   withCredentials: true,
 *   // 可选：自定义 token 获取逻辑
 *   csrfToken: () => getCsrfTokenFromServer()
 * })
 * ```
 */
export class SessionAuthPlugin implements IPlugin {
  name = 'SessionAuthPlugin'
  private config: SessionAuthPluginConfig
  private internalToken: string | null = null

  /** @param config Session 认证配置 */
  constructor(config: SessionAuthPluginConfig = {}) {
    this.config = {
      csrfMode: 'header',
      tokenHeaderName: 'X-CSRF-TOKEN', // Backwards compat
      tokenParameterName: '_csrf',
      excludedMethods: ['GET', 'HEAD', 'OPTIONS', 'TRACE'],
      withCredentials: true,
      ...config
    }
  }

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    if (this.config.withCredentials) {
      config.withCredentials = true
    }

    if (this.isMethodExcluded(config.method)) {
      return config
    }

    const token = this.getToken()
    if (!token) return config

    const mode = this.config.csrfMode || 'header'

    if (mode === 'header' || mode === 'both') {
      const headerName = this.config.tokenHeaderName || 'X-CSRF-TOKEN'
      config.headers.set(headerName, token)
    }

    if (mode === 'parameter' || mode === 'both') {
      const paramName = this.config.tokenParameterName || '_csrf'

      if (!config.params) {
        config.params = {}
      }

      // Handle URLSearchParams or object
      if (config.params instanceof URLSearchParams) {
        config.params.append(paramName, token)
      } else {
        config.params[paramName] = token
      }
    }

    return config
  }

  afterResponse = (response: AxiosResponse) => {
    // Attempt to extract CSRF token from response header to update cache
    const headerName = this.config.tokenHeaderName || 'X-CSRF-TOKEN'
    // Axios headers are case-insensitive
    const token =
      response.headers &&
      (response.headers[headerName] || response.headers[headerName.toLowerCase()])
    if (token && typeof token === 'string') {
      this.internalToken = token
    }
    return response
  }

  private isMethodExcluded(method?: string | Method): boolean {
    if (!method) return false
    const upperMethod = method.toUpperCase()
    return (this.config.excludedMethods || []).includes(upperMethod)
  }

  private getToken(): string | null {
    // 1. Manual Config
    if (this.config.csrfToken) {
      if (typeof this.config.csrfToken === 'function') {
        const val = this.config.csrfToken()
        if (val) return val
      } else {
        return this.config.csrfToken
      }
    }

    // 2. Internal Cache (from previous responses)
    if (this.internalToken) {
      return this.internalToken
    }

    // 3. Cookie (XSRF-TOKEN is standard for Spring/Angular)
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(new RegExp('(^|;\\s*)XSRF-TOKEN=([^;]*)'))
      const token = match?.[2]
      return token ? decodeURIComponent(token) : null
    }

    return null
  }
}
