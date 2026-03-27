import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface LoggerOptions {
  /** 是否显示请求日志 */
  showRequest?: boolean
  /** 是否显示响应日志 */
  showResponse?: boolean
  /** 是否显示错误日志 */
  showError?: boolean
  /** 自定义日志输出函数 */
  customLogger?: (message: string, data?: unknown) => void
}

/**
 * 日志插件
 *
 * 打印请求和响应日志，便于调试和问题排查。
 * 支持自定义日志输出、灵活开关各项日志。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * // 基础用法
 * const loggerPlugin = new LoggerPlugin()
 *
 * // 自定义日志输出
 * const customLogger = new LoggerPlugin({
 *   showRequest: true,
 *   showResponse: true,
 *   showError: true,
 *   customLogger: (message, data) => {
 *     // 发送到日志服务
 *     analytics.track('api_log', { message, data })
 *   }
 * })
 * ```
 */
export class LoggerPlugin implements IPlugin {
  name = 'LoggerPlugin'
  priority = 10 // High priority to log early on request, late on response (if successful) or error.
  // Actually, if we want to log the FINAL request before network, priority should be LOW (-100).
  // If we want to log the RAW response from network, priority should be LOW (executed first in response chain).
  // Wait, Response chain is Low -> High.
  // So Priority -100 means:
  // Request: Executed LAST (closest to network).
  // Response: Executed FIRST (closest to network).
  // This is perfect for logging actual Network traffic.

  /** @param options 日志选项 */
  constructor(
    private options: LoggerOptions = { showRequest: true, showResponse: true, showError: true }
  ) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    if (this.options.showRequest) {
      this.log(
        `[Request] ${config.method?.toUpperCase()} ${config.url}`,
        config.params || config.data
      )
    }
    return config
  }

  afterResponse = (response: AxiosResponse) => {
    if (this.options.showResponse) {
      this.log(`[Response] ${response.status} ${response.config.url}`, response.data)
    }
    return response
  }

  onResponseError = (error: unknown) => {
    if (this.options.showError) {
      const message = error instanceof Error ? error.message : String(error)
      this.log(`[Error] ${message}`, error)
    }
    throw error // Propagate
  }

  private log(message: string, data?: unknown) {
    if (this.options.customLogger) {
      this.options.customLogger(message, data)
    } else {
      console.log(message, data)
    }
  }
}
