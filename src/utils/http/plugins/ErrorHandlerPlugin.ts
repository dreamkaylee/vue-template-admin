import type { AxiosError } from 'axios'
import type { IPlugin } from '../types'

/**
 * 上传错误代码枚举
 */
export enum UploadErrorCode {
  /** 分片索引超出范围 */
  UploadChunkOutOfRange = 'UPLOAD_CHUNK_OUT_OF_RANGE',
  /** 分片上传冲突 */
  UploadChunkConflict = 'UPLOAD_CHUNK_CONFLICT',
  /** 上传请求超时 */
  UploadNetworkTimeout = 'UPLOAD_NETWORK_TIMEOUT',
  /** 文件已损坏 */
  UploadFileCorrupted = 'UPLOAD_FILE_CORRUPTED',
  /** 上传已取消 */
  UploadCanceled = 'UPLOAD_CANCELED',
  /** 未知错误 */
  UploadUnknown = 'UPLOAD_UNKNOWN'
}

/**
 * 上传阶段类型
 */
export type UploadPhase =
  | 'validation'
  | 'check_uploaded'
  | 'chunk_upload'
  | 'chunk_retry'
  | 'merge'
  | 'process'
  | 'normal_upload'

/**
 * 上传错误处理动作类型
 */
export type UploadHandlingAction = 'retry' | 'resume' | 'notify' | 'none'

/**
 * 上传错误上下文
 */
export interface UploadErrorContext {
  /** 文件 ID */
  fileId?: string
  /** 上传阶段 */
  uploadPhase?: UploadPhase
  /** 用户 ID */
  userId?: string
  /** 重试次数 */
  retryCount?: number
  /** 分片索引 */
  chunkIndex?: number
  /** 错误代码 */
  errorCode?: UploadErrorCode
}

/**
 * 上传错误处理结果
 */
export interface UploadHandleResult {
  /** 追踪 ID，用于日志和问题定位 */
  trackingId: string
  /** 错误代码 */
  errorCode?: UploadErrorCode
  /** 用户友好的错误消息 */
  userMessage: string
  /** 建议的处理动作 */
  action: UploadHandlingAction
  /** 重试延迟（毫秒） */
  retryDelay?: number
}

/**
 * 上传错误类
 *
 * @example
 * ```typescript
 * throw new UploadError(UploadErrorCode.UploadChunkOutOfRange, '分片索引超出范围')
 * ```
 */
export class UploadError extends Error {
  /** 错误代码 */
  code: UploadErrorCode

  /**
   * @param code 错误代码
   * @param message 错误消息
   */
  constructor(code: UploadErrorCode, message: string) {
    super(message)
    this.code = code
    this.name = 'UploadError'
  }
}

export interface ErrorHandlerOptions {
  /**
   * 自定义状态码到错误消息的映射
   * @example
   * ```typescript
   * messages: {
   *   400: '请求参数错误',
   *   403: '没有权限访问该资源'
   * }
   * ```
   */
  messages?: Record<number, string>
  /**
   * 服务器错误默认消息（状态码 >= 500）
   * @default 'A server error occurred. Please try again later.'
   */
  serverErrorMessage?: string
  /**
   * 未知错误默认消息
   * @default 'An unknown error occurred.'
   */
  unknownErrorMessage?: string
  /**
   * 错误消息处理回调（如显示 toast 通知）
   */
  onMessage?: (message: string, error: AxiosError) => void
  /** 上传重试次数限制 */
  uploadRetryLimit?: number
  /** 上传重试延迟（毫秒） */
  uploadRetryDelay?: number
  /** 上传错误自定义消息 */
  uploadMessages?: Partial<Record<UploadErrorCode, string>>
}

/**
 * 错误处理插件
 *
 * 提供统一的错误处理能力，包括：
 * - HTTP 状态码到用户友好消息的映射
 * - 网络错误、超时等场景的错误识别
 * - 上传错误的分类和处理策略
 * - 错误追踪 ID 生成，便于问题定位
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const errorHandler = new ErrorHandlerPlugin({
 *   messages: {
 *     400: '请求参数错误，请检查输入',
 *     401: '登录已过期，请重新登录'
 *   },
 *   serverErrorMessage: '服务器繁忙，请稍后重试',
 *   onMessage: (message, error) => {
 *     toast.error(message)
 *   }
 * })
 * ```
 */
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
    504: 'Gateway Timeout'
  }

  /** @param options 错误处理选项 */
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
      [UploadErrorCode.UploadUnknown]:
        this.options.unknownErrorMessage || 'An unknown error occurred.'
    }

    if (errorCode && this.options.uploadMessages?.[errorCode]) {
      return this.options.uploadMessages[errorCode]!
    }

    if (errorCode) {
      return defaultMessages[errorCode] || this.options.unknownErrorMessage!
    }

    return this.options.unknownErrorMessage!
  }

  private resolveUploadAction(
    errorCode?: UploadErrorCode,
    retryCount?: number
  ): UploadHandlingAction {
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

  /**
   * 手动处理错误
   *
   * @param error 错误对象
   * @param context 错误上下文
   * @returns 处理结果，包含追踪 ID、用户消息和处理动作
   */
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
      const retryDelay = action === 'retry' ? (this.options.uploadRetryDelay ?? 300) : undefined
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
