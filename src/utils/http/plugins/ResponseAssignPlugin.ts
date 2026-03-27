import type { AxiosResponse } from 'axios'
import type { IPlugin } from '../types'

export type FieldMap = (string | [string, string])[]

export class ResponseAssignPlugin implements IPlugin {
  name = 'ResponseAssignPlugin'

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
