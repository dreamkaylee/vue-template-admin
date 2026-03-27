import type { AxiosResponse, InternalAxiosRequestConfig, Method } from 'axios'
import type { IPlugin } from '../types'

export type CsrfMode = 'header' | 'parameter' | 'both'

export interface SessionAuthPluginConfig {
  /**
   * CSRF protection mode.
   * - 'header': Send token in request header (default).
   * - 'parameter': Send token as query parameter.
   * - 'both': Send in both header and parameter.
   */
  csrfMode?: CsrfMode

  /**
   * Header name for CSRF token.
   * Default: 'X-CSRF-TOKEN'
   */
  tokenHeaderName?: string

  /**
   * Parameter name for CSRF token.
   * Default: '_csrf'
   */
  tokenParameterName?: string

  /**
   * Methods to exclude from CSRF protection.
   * Default: ['GET', 'HEAD', 'OPTIONS', 'TRACE']
   */
  excludedMethods?: string[]

  /**
   * CSRF Token or function to retrieve it.
   * If not provided, plugin attempts to read from 'XSRF-TOKEN' cookie or internal cache.
   */
  csrfToken?: string | (() => string | null)

  /**
   * Enable withCredentials for cross-site requests.
   * Default: true
   */
  withCredentials?: boolean
}

export class SessionAuthPlugin implements IPlugin {
  name = 'SessionAuthPlugin'
  private config: SessionAuthPluginConfig
  private internalToken: string | null = null

  constructor(config: SessionAuthPluginConfig = {}) {
    this.config = {
      csrfMode: 'header',
      tokenHeaderName: 'X-CSRF-TOKEN', // Backwards compat
      tokenParameterName: '_csrf',
      excludedMethods: ['GET', 'HEAD', 'OPTIONS', 'TRACE'],
      withCredentials: true,
      ...config,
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
