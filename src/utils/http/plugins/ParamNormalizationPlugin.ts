import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * 参数规范化插件
 *
 * 过滤请求参数中的 undefined 和 null 值，转换为后端服务可正确解析的格式。
 * 避免发送 undefined 等后端无法解析的数据。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const paramNormalization = new ParamNormalizationPlugin()
 *
 * // 请求参数 { name: '张三', age: undefined, gender: null }
 * // 规范化后变为 { name: '张三' }
 * ```
 */
export class ParamNormalizationPlugin implements IPlugin {
  name = 'ParamNormalizationPlugin'
  priority = 100 // Run early

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    if (config.params) {
      config.params = this.cleanObject(config.params)
    }
    // Only clean plain objects in data, avoid Blob, FormData etc.
    if (config.data && typeof config.data === 'object' && config.data.constructor === Object) {
      config.data = this.cleanObject(config.data)
    }
    return config
  }

  /**
   * 清理对象，移除 undefined 和 null 值
   */
  private cleanObject(obj: Record<string, unknown>): Record<string, unknown> {
    const newObj: Record<string, unknown> = {}
    Object.keys(obj).forEach((key) => {
      const value = obj[key]
      if (value !== undefined && value !== null) {
        newObj[key] = value
      }
    })
    return newObj
  }
}
