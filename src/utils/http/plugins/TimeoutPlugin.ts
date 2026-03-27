import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export class TimeoutPlugin implements IPlugin {
  name = 'TimeoutPlugin'
  priority = 100

  constructor(private timeout: number = 10000) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    if (config.timeout === undefined || config.timeout === 0) {
      config.timeout = this.timeout
    }
    return config
  }
}
