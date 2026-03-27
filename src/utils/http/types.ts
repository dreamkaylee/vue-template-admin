import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

export interface IPlugin {
  /**
   * Plugin Name (Unique ID)
   */
  name: string

  /**
   * Execution Priority.
   * Higher value = Executed earlier in Request phase, and later in Response phase (Onion model).
   * Default: 0
   */
  priority?: number

  /**
   * Called when plugin is registered to an instance
   */
  onInstall?: (instance: AxiosInstance) => void

  /**
   * Request Interceptor
   */
  beforeRequest?: (
    config: InternalAxiosRequestConfig,
  ) => InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig>

  /**
   * Request Error Interceptor
   */
  onRequestError?: (error: unknown) => unknown

  /**
   * Response Interceptor
   */
  afterResponse?: (response: AxiosResponse) => AxiosResponse | Promise<AxiosResponse>

  /**
   * Response Error Interceptor
   * Return Promise.resolve(response) to recover, or Promise.reject(error) to propagate.
   */
  onResponseError?: (error: unknown) => unknown
}
