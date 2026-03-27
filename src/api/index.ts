/**
 * API 模块入口
 *
 * 导出统一的请求方法和类型定义
 */

export {
  default as request,
  Request,
  createRequest,
  createAuthRequest,
  createUploadRequest
} from './request'

// 类型导出
export type {
  ApiResponse,
  ApiRequestConfig,
  RequestOptions,
  RefreshTokenCallback,
  ErrorMessageCallback
} from './request'
