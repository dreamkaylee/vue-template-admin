import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface RetryOptions {
  retries?: number
  retryDelay?: number
  shouldRetry?: (error: AxiosError) => boolean
}

export class RetryPlugin implements IPlugin {
  name = 'RetryPlugin'
  // Lower priority means it runs earlier in the Error handling stack (reversed).
  // Actually, Manager iterates reversed (Low -> High).
  // So High priority runs LAST in error handling (outermost).
  // We want retry to happen if inner plugins didn't handle it.
  priority = 10

  private instance: AxiosInstance | null = null

  constructor(private options: RetryOptions = { retries: 3, retryDelay: 1000 }) {}

  onInstall(instance: AxiosInstance) {
    this.instance = instance
  }

  private isAxiosError(error: unknown): error is AxiosError {
    return !!(error as AxiosError).isAxiosError
  }

  onResponseError = async (error: unknown) => {
    if (!this.isAxiosError(error)) throw error

    const config = error.config as InternalAxiosRequestConfig & { __retryCount?: number }
    // If no config (network error sometimes?), can't retry easily.
    if (!config || !this.instance) throw error

    // Check custom condition
    const shouldRetry = this.options.shouldRetry ? this.options.shouldRetry(error) : true

    if (!shouldRetry) throw error

    config.__retryCount = config.__retryCount || 0

    if (config.__retryCount < (this.options.retries || 0)) {
      config.__retryCount += 1

      // Delay
      if (this.options.retryDelay && this.options.retryDelay > 0) {
        await new Promise((resolve) => setTimeout(resolve, this.options.retryDelay))
      }

      // Retry
      // Note: This triggers the whole chain again.
      return this.instance.request(config)
    }

    throw error
  }
}
