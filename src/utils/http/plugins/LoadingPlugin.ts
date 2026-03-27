import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface LoadingOptions {
  onShow: () => void
  onHide: () => void
  /** 延迟显示 loading 的时间（毫秒），用于过滤快速请求 */
  delay?: number
}

/**
 * 加载状态插件
 *
 * 自动管理请求期间的加载状态，支持延迟显示以过滤快速请求。
 * 当请求被取消时，正确减少计数并隐藏 loading。
 *
 * @since 1.0.0
 */
export class LoadingPlugin implements IPlugin {
  name = 'LoadingPlugin'
  private count = 0
  private timer: ReturnType<typeof setTimeout> | null = null
  private _shown = false // 标记 loading 是否已显示

  constructor(private options: LoadingOptions) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    this.count++

    // 注册 abort 监听，请求取消时正确减少计数
    const abortHandler = () => {
      this.decrease()
    }

    // 将 abort handler 绑定到 config，并在响应/错误时清理
    ;(
      config as InternalAxiosRequestConfig & { __loadingAbortHandler?: () => void }
    ).__loadingAbortHandler = abortHandler

    // 注册 abort 监听器
    const signal = config.signal
    if (signal && signal.addEventListener) {
      signal.addEventListener('abort', abortHandler)
    }

    if (this.count === 1) {
      if (this.options.delay) {
        this.timer = setTimeout(() => {
          this._shown = true
          this.options.onShow()
        }, this.options.delay)
      } else {
        this._shown = true
        this.options.onShow()
      }
    }
    return config
  }

  afterResponse = (response: AxiosResponse) => {
    // 清理 abort handler
    const handler = (
      response.config as InternalAxiosRequestConfig & { __loadingAbortHandler?: () => void }
    ).__loadingAbortHandler
    const signal = response.config.signal
    if (handler && signal && signal.removeEventListener) {
      signal.removeEventListener('abort', handler)
    }
    this.decrease()
    return response
  }

  onResponseError = (error: unknown) => {
    this.decrease()
    throw error
  }

  private decrease() {
    this.count--
    if (this.count < 0) this.count = 0
    if (this.count === 0) {
      if (this.timer) {
        clearTimeout(this.timer)
        this.timer = null
      }
      // 只有在 loading 已显示时才隐藏
      if (this._shown) {
        this._shown = false
        this.options.onHide()
      }
    }
  }
}
