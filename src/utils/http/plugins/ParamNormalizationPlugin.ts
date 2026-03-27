import type { InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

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
