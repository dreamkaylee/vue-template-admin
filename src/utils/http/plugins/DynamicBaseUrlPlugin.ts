import type { IPlugin } from '../types'
import type { InternalAxiosRequestConfig } from 'axios'

export type BaseUrlResolver = (config: InternalAxiosRequestConfig) => string | Promise<string>

/**
 * 动态基础 URL 插件
 * 支持根据请求配置动态解析 baseURL
 */
export class DynamicBaseUrlPlugin implements IPlugin {
  name = 'DynamicBaseUrlPlugin'
  priority = 1000 // 极高优先级，确保在其他插件修改 URL 前生效

  constructor(private resolver: BaseUrlResolver) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    const resolvedBaseUrl = await this.resolver(config)
    if (resolvedBaseUrl) {
      config.baseURL = resolvedBaseUrl
    }
    return config
  }
}
