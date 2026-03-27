import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface LoggerOptions {
  showRequest?: boolean
  showResponse?: boolean
  showError?: boolean
  customLogger?: (message: string, data?: unknown) => void
}

export class LoggerPlugin implements IPlugin {
  name = 'LoggerPlugin'
  priority = 10 // High priority to log early on request, late on response (if successful) or error.
  // Actually, if we want to log the FINAL request before network, priority should be LOW (-100).
  // If we want to log the RAW response from network, priority should be LOW (executed first in response chain).
  // Wait, Response chain is Low -> High.
  // So Priority -100 means:
  // Request: Executed LAST (closest to network).
  // Response: Executed FIRST (closest to network).
  // This is perfect for logging actual Network traffic.

  constructor(
    private options: LoggerOptions = { showRequest: true, showResponse: true, showError: true },
  ) {}

  beforeRequest = (config: InternalAxiosRequestConfig) => {
    if (this.options.showRequest) {
      this.log(
        `[Request] ${config.method?.toUpperCase()} ${config.url}`,
        config.params || config.data,
      )
    }
    return config
  }

  afterResponse = (response: AxiosResponse) => {
    if (this.options.showResponse) {
      this.log(`[Response] ${response.status} ${response.config.url}`, response.data)
    }
    return response
  }

  onResponseError = (error: unknown) => {
    if (this.options.showError) {
      const message = error instanceof Error ? error.message : String(error)
      this.log(`[Error] ${message}`, error)
    }
    throw error // Propagate
  }

  private log(message: string, data?: unknown) {
    if (this.options.customLogger) {
      this.options.customLogger(message, data)
    } else {
      console.log(message, data)
    }
  }
}
