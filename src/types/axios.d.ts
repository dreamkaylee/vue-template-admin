/**
 * Axios 类型扩展
 *
 * 为 InternalAxiosRequestConfig 添加自定义属性的类型定义
 * 解决 TypeScript 对插件注入属性的类型检查问题
 *
 * 注意：fileUploadOptions 类型在 src/utils/http/upload/types.ts 中定义
 *
 * @module types/axios
 */

import 'axios'

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    /**
     * 跳过认证
     * 设置为 true 时，JwtBearerTokenPlugin 不会添加 Authorization 头
     */
    skipAuth?: boolean

    /**
     * 忽略重复请求取消
     * 设置为 true 时，CancelRequestPlugin 不会取消重复请求
     */
    ignoreDuplicateCancel?: boolean

    /**
     * 自定义重试次数
     * 覆盖 RetryPlugin 的默认重试次数
     */
    retryCount?: number

    /**
     * 跳过错误处理
     * 设置为 true 时，ErrorHandlerPlugin 不会处理该请求的错误
     */
    skipErrorHandler?: boolean

    // ========================================
    // 内部使用的属性（插件间通信）
    // ========================================

    /**
     * @internal 刷新令牌标记
     * 标记当前请求为刷新令牌请求，避免 AuthRefreshPlugin 递归处理
     */
    _refreshToken?: boolean

    /**
     * @internal 刷新令牌标记（新版）
     */
    _isRetry?: boolean

    /**
     * @internal 重试计数
     * RetryPlugin 用于记录当前请求已重试的次数
     */
    __retryCount?: number

    /**
     * @internal Mock 响应状态码
     * MockResponsePlugin 用于存储模拟的状态码
     */
    __mockStatus?: number

    /**
     * @internal Mock 响应数据
     * MockResponsePlugin 用于存储模拟的响应数据
     */
    __mockData?: unknown

    /**
     * @internal Loading 插件的中断处理函数
     * LoadingPlugin 用于在请求取消时正确减少计数
     */
    __loadingAbortHandler?: () => void
  }
}
