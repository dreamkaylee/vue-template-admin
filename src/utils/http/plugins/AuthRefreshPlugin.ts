import type { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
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

/**
 * 认证刷新队列插件
 *
 * 自动处理 token 刷新功能，当多个请求同时遇到 401 未授权错误时，
 * 只有第一个请求会触发刷新，其他请求会进入队列等待刷新完成后重试。
 *
 * @since 1.0.0
 */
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
      onFailure
    } = this.options

    const isUnauthorized = error.response && statusCodes?.includes(error.response.status)
    const customShouldRefresh = shouldRefresh ? shouldRefresh(error) : isUnauthorized

    if (customShouldRefresh) {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _isRetry?: boolean }

      // 核心修复：如果刷新请求本身返回 401，说明 refresh token 也过期了
      // 应该清空队列并抛出错误，而不是让请求卡死
      if (originalRequest._isRetry && error.response?.status === 401) {
        const queue = [...this.requestsQueue]
        this.requestsQueue = []
        this.isRefreshing = false
        // 拒绝队列中所有等待的请求
        queue.forEach(({ reject }) => reject(error))
        throw error
      }

      // 避免无限循环：如果这是重试请求且不是 401 错误，直接抛出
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

          // 保存队列副本并在刷新成功后重试
          const queue = [...this.requestsQueue]
          this.requestsQueue = []

          // 重试队列中的所有请求
          for (const { resolve, reject, config } of queue) {
            if (attachTokenToRequest) {
              attachTokenToRequest(config, refreshResult)
            }
            this.instance!.request(config).then(resolve).catch(reject)
          }

          // 重试当前请求
          if (attachTokenToRequest) {
            attachTokenToRequest(originalRequest, refreshResult)
          }
          return this.instance.request(originalRequest)
        } catch (refreshError) {
          if (onFailure) {
            onFailure(refreshError)
          }
          // 修复：保存队列副本并在失败后拒绝
          const queue = [...this.requestsQueue]
          this.requestsQueue = []
          // 拒绝队列中所有等待的请求
          queue.forEach(({ reject }) => reject(refreshError))
          throw refreshError
        } finally {
          this.isRefreshing = false
        }
      } else {
        // 添加到队列并等待刷新完成
        // 注意：返回 Promise 使请求挂起，刷新成功后会在上方循环中被重新执行
        return new Promise<AxiosResponse>((resolve, reject) => {
          // 包装 resolve/reject，确保类型正确
          this.requestsQueue.push({
            resolve: (value: unknown) => resolve(value as AxiosResponse),
            reject,
            config: originalRequest
          })
        })
      }
    }

    throw error
  }
}
