/**
 * HTTP 错误消息常量
 *
 * 统一管理 HTTP 状态码对应的错误消息
 * 供 Request 类和 ErrorHandlerPlugin 共同使用
 *
 * @module constants/errorMessages
 */

/**
 * 默认 HTTP 状态码错误消息映射
 */
export const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
  400: '请求参数错误',
  401: '登录已过期，请重新登录',
  403: '没有权限访问该资源',
  404: '请求的资源不存在',
  408: '请求超时，请稍后重试',
  409: '请求冲突，请稍后重试',
  422: '参数校验失败',
  429: '请求过于频繁，请稍后重试',
  500: '服务器繁忙，请稍后重试',
  502: '服务器网关错误',
  503: '服务暂时不可用',
  504: '网关超时，请稍后重试'
}

/**
 * 默认服务器错误消息
 */
export const DEFAULT_SERVER_ERROR_MESSAGE = '服务器繁忙，请稍后重试'

/**
 * 默认未知错误消息
 */
export const DEFAULT_UNKNOWN_ERROR_MESSAGE = '网络错误，请检查网络连接'

/**
 * 默认请求超时消息
 */
export const DEFAULT_TIMEOUT_MESSAGE = '请求超时，请稍后重试'

/**
 * 默认网络错误消息
 */
export const DEFAULT_NETWORK_ERROR_MESSAGE = '网络错误，请检查网络连接'
