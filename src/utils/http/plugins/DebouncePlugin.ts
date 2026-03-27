import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export class DebouncePlugin implements IPlugin {
  name = 'DebouncePlugin'
  priority = 90

  private timers = new Map<
    string,
    { timer: ReturnType<typeof setTimeout>; reject: (reason?: unknown) => void }
  >()

  constructor(
    private delay: number = 300,
    private generateKey?: (config: InternalAxiosRequestConfig) => string,
  ) {}

  beforeRequest = (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    return new Promise((resolve, reject) => {
      const key = this.getKey(config)

      const existing = this.timers.get(key)
      if (existing) {
        clearTimeout(existing.timer)
        existing.reject(new Error(`[Debounce] Request cancelled: ${key}`))
      }

      const timer = setTimeout(() => {
        this.timers.delete(key)
        resolve(config)
      }, this.delay)

      this.timers.set(key, { timer, reject })
    })
  }

  private getKey(config: InternalAxiosRequestConfig): string {
    return this.generateKey ? this.generateKey(config) : `${config.method}:${config.url}`
  }
}
