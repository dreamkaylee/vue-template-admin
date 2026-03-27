import type { InternalAxiosRequestConfig, Method } from 'axios'
import type { IPlugin } from '../types'

export type HeaderResolver = (
  config: InternalAxiosRequestConfig,
) => Record<string, string> | Promise<Record<string, string>>

/**
 * 自适应请求头插件
 * 根据请求方法、配置等动态添加请求头
 */
export class AdaptiveHeaderPlugin implements IPlugin {
  name = 'AdaptiveHeaderPlugin'
  priority = 900

  constructor(
    private resolver: HeaderResolver,
    private methods?: Method[] | string[],
  ) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    // 如果指定了方法列表，则仅在匹配时执行
    if (this.methods && this.methods.length > 0) {
      const currentMethod = config.method?.toLowerCase()
      const isMatch = this.methods.some((m) => m.toLowerCase() === currentMethod)
      if (!isMatch) return config
    }

    const headers = await this.resolver(config)
    if (headers) {
      config.headers = config.headers || {}
      Object.assign(config.headers, headers)
    }
    return config
  }
}
