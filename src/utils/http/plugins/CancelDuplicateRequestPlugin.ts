import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export class CancelDuplicateRequestPlugin implements IPlugin {
  name = 'CancelDuplicateRequestPlugin'
  priority = 80

  private pendingRequests = new Map<string, AbortController>()

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    const key = this.generateKey(config)

    if (this.pendingRequests.has(key)) {
      const controller = this.pendingRequests.get(key)
      if (controller) {
        controller.abort('Duplicate request cancelled')
      }
      this.pendingRequests.delete(key)
    }

    const controller = new AbortController()
    config.signal = controller.signal
    this.pendingRequests.set(key, controller)

    return config
  }

  afterResponse = (response: AxiosResponse) => {
    const key = this.generateKey(response.config as InternalAxiosRequestConfig)
    this.pendingRequests.delete(key)
    return response
  }

  onResponseError = (error: unknown) => {
    const err = error as { config?: InternalAxiosRequestConfig }
    if (err.config) {
      const key = this.generateKey(err.config)
      this.pendingRequests.delete(key)
    }
    throw error
  }

  private generateKey(config: InternalAxiosRequestConfig): string {
    return `${config.method}:${config.url}`
  }
}
