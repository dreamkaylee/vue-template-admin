import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface LoadingOptions {
  onShow: () => void
  onHide: () => void
  delay?: number
}

export class LoadingPlugin implements IPlugin {
  name = 'LoadingPlugin'
  private count = 0
  private timer: ReturnType<typeof setTimeout> | null = null

  constructor(private options: LoadingOptions) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    this.count++
    if (this.count === 1) {
      if (this.options.delay) {
        this.timer = setTimeout(() => this.options.onShow(), this.options.delay)
      } else {
        this.options.onShow()
      }
    }
    return config
  }

  afterResponse = (response: AxiosResponse) => {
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
      this.options.onHide()
    }
  }
}
