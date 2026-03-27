import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export class ThrottlePlugin implements IPlugin {
  name = 'ThrottlePlugin'
  priority = 90

  private lastRun = new Map<string, number>()

  constructor(
    private interval: number = 1000,
    private generateKey?: (config: InternalAxiosRequestConfig) => string,
  ) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    const key = this.getKey(config)
    const now = Date.now()
    const last = this.lastRun.get(key) || 0

    if (now - last < this.interval) {
      throw new Error(`[Throttle] Request throttled: ${key}`)
    }

    this.lastRun.set(key, now)
    return config
  }

  private getKey(config: InternalAxiosRequestConfig): string {
    return this.generateKey ? this.generateKey(config) : `${config.method}:${config.url}`
  }
}
