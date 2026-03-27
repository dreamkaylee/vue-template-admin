import type { AxiosError } from 'axios'
import type { IPlugin } from '../types'

export enum UploadErrorCode {
  UploadChunkOutOfRange = 'UPLOAD_CHUNK_OUT_OF_RANGE',
  UploadChunkConflict = 'UPLOAD_CHUNK_CONFLICT',
  UploadNetworkTimeout = 'UPLOAD_NETWORK_TIMEOUT',
  UploadFileCorrupted = 'UPLOAD_FILE_CORRUPTED',
  UploadCanceled = 'UPLOAD_CANCELED',
  UploadUnknown = 'UPLOAD_UNKNOWN'
}

export type UploadPhase =
  | 'validation'
  | 'check_uploaded'
  | 'chunk_upload'
  | 'chunk_retry'
  | 'merge'
  | 'process'
  | 'normal_upload'

export type UploadHandlingAction = 'retry' | 'resume' | 'notify' | 'none'

export interface UploadErrorContext {
  fileId?: string
  uploadPhase?: UploadPhase
  userId?: string
  retryCount?: number
  chunkIndex?: number
  errorCode?: UploadErrorCode
}

export interface UploadHandleResult {
  trackingId: string
  errorCode?: UploadErrorCode
  userMessage: string
  action: UploadHandlingAction
  retryDelay?: number
}

export class UploadError extends Error {
  code: UploadErrorCode

  constructor(code: UploadErrorCode, message: string) {
    super(message)
    this.code = code
    this.name = 'UploadError'
  }
}

export interface ErrorHandlerOptions {
  /**
   * Custom mapping of status codes to messages
   */
  messages?: Record<number, string>
  /**
   * Default message for server errors (>= 500)
   */
  serverErrorMessage?: string
  /**
   * Default message for unknown errors
   */
  unknownErrorMessage?: string
  /**
   * Callback to handle the formatted error message (e.g., show a toast)
   */
  onMessage?: (message: string, error: AxiosError) => void
  uploadRetryLimit?: number
  uploadRetryDelay?: number
  uploadMessages?: Partial<Record<UploadErrorCode, string>>
}

export class ErrorHandlerPlugin implements IPlugin {
  name = 'ErrorHandlerPlugin'
  // Should run late in the response error chain so it can catch errors from other plugins
  // But before final rejection.
  priority = -100

  private defaultMessages: Record<number, string> = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    408: 'Request Timeout',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
  }

  constructor(private options: ErrorHandlerOptions = {}) {
    this.options.serverErrorMessage =
      options.serverErrorMessage || 'A server error occurred. Please try again later.'
    this.options.unknownErrorMessage = options.unknownErrorMessage || 'An unknown error occurred.'
  }

  private isAxiosError(error: unknown): error is AxiosError {
    return !!(error as AxiosError).isAxiosError
  }

  private isUploadHandled(error: unknown): boolean {
    return (
      !!error &&
      typeof error === 'object' &&
      '__uploadHandled' in error &&
      Boolean((error as Record<string, unknown>).__uploadHandled)
    )
  }

  private generateTrackingId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }

  private resolveUploadMessage(errorCode?: UploadErrorCode): string {
    const defaultMessages: Record<UploadErrorCode, string> = {
      [UploadErrorCode.UploadChunkOutOfRange]: 'Upload chunk index out of range',
      [UploadErrorCode.UploadChunkConflict]: 'Upload chunk conflict detected',
      [UploadErrorCode.UploadNetworkTimeout]: 'Upload request timeout',
      [UploadErrorCode.UploadFileCorrupted]: 'Upload file corrupted',
      [UploadErrorCode.UploadCanceled]: 'Upload canceled',
      [UploadErrorCode.UploadUnknown]: this.options.unknownErrorMessage || 'An unknown error occurred.'
    }

    if (errorCode && this.options.uploadMessages?.[errorCode]) {
      return this.options.uploadMessages[errorCode]!
    }

    if (errorCode) {
      return defaultMessages[errorCode] || this.options.unknownErrorMessage!
    }

    return this.options.unknownErrorMessage!
  }

  private resolveUploadAction(errorCode?: UploadErrorCode, retryCount?: number): UploadHandlingAction {
    if (errorCode === UploadErrorCode.UploadCanceled) return 'none'
    if (errorCode === UploadErrorCode.UploadChunkConflict) return 'resume'

    const retryLimit = this.options.uploadRetryLimit ?? 3
    const allowRetry = retryCount !== undefined ? retryCount < retryLimit : true

    if (
      allowRetry &&
      (errorCode === UploadErrorCode.UploadNetworkTimeout ||
        errorCode === UploadErrorCode.UploadUnknown)
    ) {
      return 'retry'
    }

    return 'notify'
  }

  private resolveErrorCode(error: unknown, fallback?: UploadErrorCode): UploadErrorCode {
    if (error instanceof UploadError) return error.code

    if (this.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') return UploadErrorCode.UploadNetworkTimeout
      if (error.message === 'Network Error') return UploadErrorCode.UploadNetworkTimeout
    }

    return fallback || UploadErrorCode.UploadUnknown
  }

  private decorateUploadError(
    error: unknown,
    payload: UploadHandleResult,
    context: UploadErrorContext
  ): void {
    if (!error || typeof error !== 'object') return

    const target = error as Record<string, unknown>
    target.trackingId = payload.trackingId
    target.errorCode = payload.errorCode
    target.userMessage = payload.userMessage
    target.__uploadHandled = true
    target.uploadContext = context
  }

  async handle(error: unknown, context: UploadErrorContext = {}): Promise<UploadHandleResult> {
    if (this.isUploadHandled(error)) {
      const existing = error as Record<string, unknown>
      return {
        trackingId: String(existing.trackingId || this.generateTrackingId()),
        errorCode: existing.errorCode as UploadErrorCode | undefined,
        userMessage: String(existing.userMessage || this.options.unknownErrorMessage),
        action: 'none'
      }
    }

    try {
      const trackingId = this.generateTrackingId()
      const errorCode = this.resolveErrorCode(error, context.errorCode)
      const userMessage = this.resolveUploadMessage(errorCode)
      const action = this.resolveUploadAction(errorCode, context.retryCount)
      const retryDelay =
        action === 'retry' ? this.options.uploadRetryDelay ?? 300 : undefined
      const result: UploadHandleResult = {
        trackingId,
        errorCode,
        userMessage,
        action,
        retryDelay
      }

      this.decorateUploadError(error, result, context)
      return result
    } catch {
      const fallbackTrackingId = this.generateTrackingId()
      const fallbackMessage = this.options.unknownErrorMessage || 'An unknown error occurred.'
      const fallback: UploadHandleResult = {
        trackingId: fallbackTrackingId,
        errorCode: context.errorCode,
        userMessage: fallbackMessage,
        action: 'notify'
      }
      this.decorateUploadError(error, fallback, context)
      return fallback
    }
  }

  onResponseError = (error: unknown) => {
    let message = this.options.unknownErrorMessage!

    if (this.isAxiosError(error)) {
      const axiosError = error
      const status = axiosError.response?.status

      if (status) {
        if (this.options.messages?.[status]) {
          message = this.options.messages[status]
        } else if (this.defaultMessages[status]) {
          message = this.defaultMessages[status]
        } else if (status >= 500) {
          message = this.options.serverErrorMessage!
        }
      } else if (axiosError.code === 'ECONNABORTED') {
        message = 'Request timeout'
      } else if (axiosError.message === 'Network Error') {
        message = 'Network error, please check your connection'
      }
    } else if (error instanceof Error) {
      message = error.message
    }

    // Decorate error object with user-friendly message
    if (error && typeof error === 'object') {
      ;(error as Record<string, unknown>).userMessage = message
    }

    if (this.options.onMessage && this.isAxiosError(error)) {
      this.options.onMessage(message, error)
    }

    throw error
  }
}
