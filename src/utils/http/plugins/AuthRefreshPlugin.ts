import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface AuthRefreshOptions {
  /**
   * Logic to refresh the token. Should return a promise that resolves when refresh is done.
   */
  requestRefresh: (error: AxiosError) => Promise<unknown>
  /**
   * Callback to update request config with new token before retrying.
   */
  attachTokenToRequest?: (config: InternalAxiosRequestConfig, refreshResult: unknown) => void
  /**
   * Callback when refresh succeeds
   */
  onSuccess?: (refreshResult: unknown) => void
  /**
   * Callback when refresh fails
   */
  onFailure?: (error: unknown) => void
  /**
   * Status code that triggers refresh. Default is 401.
   */
  statusCodes?: number[]
  /**
   * Check if error should trigger refresh
   */
  shouldRefresh?: (error: AxiosError) => boolean
}

export class AuthRefreshPlugin implements IPlugin {
  name = 'AuthRefreshPlugin'
  // High priority to handle 401 early in the response error chain
  priority = 50

  private isRefreshing = false
  private requestsQueue: Array<{
    resolve: (value: unknown) => void
    reject: (reason?: unknown) => void
    config: InternalAxiosRequestConfig
  }> = []
  private instance: AxiosInstance | null = null

  constructor(private options: AuthRefreshOptions) {
    this.options.statusCodes = options.statusCodes || [401]
  }

  onInstall(instance: AxiosInstance) {
    this.instance = instance
  }

  private isAxiosError(error: unknown): error is AxiosError {
    return !!(error as AxiosError).isAxiosError
  }

  onResponseError = async (error: unknown) => {
    if (!this.instance || !this.isAxiosError(error) || !error.config) throw error

    const {
      statusCodes,
      shouldRefresh,
      requestRefresh,
      attachTokenToRequest,
      onSuccess,
      onFailure,
    } = this.options

    const isUnauthorized = error.response && statusCodes?.includes(error.response.status)
    const customShouldRefresh = shouldRefresh ? shouldRefresh(error) : isUnauthorized

    if (customShouldRefresh) {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _isRetry?: boolean }

      // Avoid infinite loop if the refresh request itself fails with 401
      if (originalRequest._isRetry) {
        throw error
      }
      originalRequest._isRetry = true

      if (!this.isRefreshing) {
        this.isRefreshing = true

        try {
          const refreshResult = await requestRefresh(error)

          if (onSuccess) {
            onSuccess(refreshResult)
          }

          // Retry queued requests
          this.requestsQueue.forEach(({ resolve, reject, config }) => {
            if (attachTokenToRequest) {
              attachTokenToRequest(config, refreshResult)
            }
            this.instance!.request(config).then(resolve).catch(reject)
          })
          this.requestsQueue = []

          // Retry current request
          if (attachTokenToRequest) {
            attachTokenToRequest(originalRequest, refreshResult)
          }
          return this.instance.request(originalRequest)
        } catch (refreshError) {
          if (onFailure) {
            onFailure(refreshError)
          }
          // Reject queued requests
          this.requestsQueue.forEach(({ reject }) => reject(refreshError))
          this.requestsQueue = []
          throw refreshError
        } finally {
          this.isRefreshing = false
        }
      } else {
        // Add to queue and wait for refresh to finish
        return new Promise((resolve, reject) => {
          this.requestsQueue.push({ resolve, reject, config: originalRequest })
        })
      }
    }

    throw error
  }
}
