import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export class ConcurrentRequestsPlugin implements IPlugin {
  name = 'ConcurrentRequestsPlugin'
  priority = 50

  private activeCount = 0
  private queue: Array<(value: unknown) => void> = []

  constructor(private limit: number = 5) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    if (this.activeCount >= this.limit) {
      await new Promise((resolve) => this.queue.push(resolve))
    }
    this.activeCount++
    return config
  }

  afterResponse = (response: AxiosResponse) => {
    this.release()
    return response
  }

  onResponseError = (error: unknown) => {
    this.release()
    throw error
  }

  private release() {
    this.activeCount--
    if (this.queue.length > 0) {
      const next = this.queue.shift()
      if (next) next(true)
    }
  }
}
