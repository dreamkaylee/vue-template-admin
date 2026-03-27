import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

/**
 * Mock 项配置
 */
interface MockItem {
  /** 响应状态码 */
  status: number
  /** 响应数据 */
  data: unknown
  /** 响应延迟（毫秒） */
  delay?: number
}

/**
 * Mock 响应插件
 *
 * 用于本地开发和测试，自动返回预设的响应数据。
 * 支持配置特定 URL 的 mock 响应，包括状态码、数据和延迟。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const mockPlugin = new MockResponsePlugin({
 *   '/api/users': {
 *     status: 200,
 *     data: [{ id: 1, name: '张三' }, { id: 2, name: '李四' }],
 *     delay: 500 // 模拟网络延迟
 *   },
 *   '/api/error': {
 *     status: 500,
 *     data: { message: '服务器错误' }
 *   }
 * })
 * ```
 */
export class MockResponsePlugin implements IPlugin {
  name = 'MockResponsePlugin'
  priority = 1000

  /** @param mockConfig mock 配置，key 为 URL，value 为 MockItem */
  constructor(private mockConfig: Record<string, MockItem>) {}

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    const mock = this.mockConfig[config.url || '']
    if (mock) {
      if (mock.delay) await new Promise((resolve) => setTimeout(resolve, mock.delay))

      // Use Record<string, unknown> for safe access
      const customConfig = config as InternalAxiosRequestConfig & Record<string, unknown>
      customConfig.__mockStatus = mock.status
      customConfig.__mockData = mock.data
    }
    return config
  }

  afterResponse = (response: AxiosResponse) => {
    const config = response.config as InternalAxiosRequestConfig & {
      __mockStatus?: number
      __mockData?: unknown
    }
    const mockStatus = config.__mockStatus
    if (mockStatus && mockStatus >= 400) {
      const error = new Error('Mock Error') as Error & {
        isAxiosError?: boolean
        response?: Partial<AxiosResponse>
        config?: InternalAxiosRequestConfig
      }
      error.isAxiosError = true
      error.response = {
        status: mockStatus,
        data: config.__mockData,
        config: response.config,
        headers: response.headers
      }
      error.config = response.config
      throw error
    }
    return response
  }
}
