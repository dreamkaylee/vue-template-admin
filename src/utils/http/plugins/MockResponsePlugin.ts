import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

interface MockItem {
  status: number
  data: unknown
  delay?: number
}

export class MockResponsePlugin implements IPlugin {
  name = 'MockResponsePlugin'
  priority = 1000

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
        headers: response.headers,
      }
      error.config = response.config
      throw error
    }
    return response
  }
}
