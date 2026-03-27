import type { AxiosResponse } from 'axios'
import type { IPlugin } from '../types'

/**
 * 字段映射类型
 * - 字符串：直接使用相同的字段名
 * - 数组 [source, dest]：将 source 字段映射到 dest
 */
export type FieldMap = (string | [string, string])[]

/**
 * 响应赋值插件
 *
 * 将响应数据中的特定字段合并到 response 对象，
 * 方便直接通过 response 访问常用的响应字段。
 * 支持字段重命名。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * // 将 response.data.code、response.data.data 赋值到 response 对象
 * const assignPlugin = new ResponseAssignPlugin(['code', 'data'])
 *
 * // 字段重命名：将 response.data.statusCode 映射到 response.statusCode
 * const renamePlugin = new ResponseAssignPlugin([
 *   ['statusCode', 'statusCode'],
 *   ['result', 'data']
 * ])
 * ```
 */
export class ResponseAssignPlugin implements IPlugin {
  name = 'ResponseAssignPlugin'

  /** @param map 字段映射配置 */
  constructor(private map: FieldMap) {}

  afterResponse = (response: AxiosResponse) => {
    if (!response.data || typeof response.data !== 'object') return response

    // Use Record<string, unknown> to safely access dynamic properties
    const target = response as unknown as Record<string, unknown>

    this.map.forEach((item) => {
      if (typeof item === 'string') {
        if (item in response.data) {
          target[item] = response.data[item]
        }
      } else if (Array.isArray(item)) {
        const [source, dest] = item
        if (source in response.data) {
          target[dest] = response.data[source]
        }
      }
    })
    return response
  }
}
