import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'

export interface BatchRequestOptions {
  /**
   * 批处理延迟时间（毫秒）
   * @description 等待更多请求加入批次的时间
   * @default 100
   */
  batchDelay?: number
  /**
   * 批处理最大并发数
   * @description 单批次最多包含的请求数量
   * @default 10
   */
  maxBatchSize?: number
  /**
   * 批处理分组 key 生成函数
   * @description 同一 key 的请求会被合并到同一批次
   */
  generateGroupKey?: (config: InternalAxiosRequestConfig) => string
  /**
   * 是否启用批处理
   * @default true
   */
  enabled?: boolean
}

/**
 * 批处理请求插件
 *
 * 自动将短时间内到达的、相同 group key 的请求合并为一个批量请求。
 * 适用于减少服务器压力和提高性能。
 *
 * @experimental 此插件目前为实验性功能，不建议在生产环境使用。
 * 当前实现存在以下限制：
 * 1. 批处理响应机制需要服务端支持
 * 2. 请求合并后的响应分发逻辑未完全实现
 * 3. 错误处理可能影响整个批次
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const batchPlugin = new BatchRequestPlugin({
 *   batchDelay: 100,
 *   maxBatchSize: 10,
 *   generateGroupKey: (config) => config.url?.split('?')[0] || '',
 *   enabled: true
 * })
 * ```
 */
export class BatchRequestPlugin implements IPlugin {
  name = 'BatchRequestPlugin'
  priority = 50

  private instance: AxiosInstance | null = null
  private options: Required<BatchRequestOptions>

  private pendingBatch = new Map<string, BatchItem[]>()
  private batchTimer = new Map<string, ReturnType<typeof setTimeout>>()

  constructor(options: BatchRequestOptions = {}) {
    if (import.meta.env.DEV) {
      console.warn(
        '[BatchRequestPlugin] This plugin is experimental and may not work as expected. ' +
          'Use with caution in production environments.'
      )
    }
    this.options = {
      batchDelay: options.batchDelay ?? 100,
      maxBatchSize: options.maxBatchSize ?? 10,
      generateGroupKey: options.generateGroupKey || this.defaultGroupKey,
      enabled: options.enabled ?? true
    }
  }

  onInstall(instance: AxiosInstance) {
    this.instance = instance
  }

  /**
   * 手动触发批处理发送
   * @param groupKey 批处理分组 key，不传则发送所有批次
   */
  flush(groupKey?: string): void {
    if (groupKey) {
      this.sendBatch(groupKey)
    } else {
      this.pendingBatch.forEach((_, key) => this.sendBatch(key))
    }
  }

  /**
   * 获取当前待处理的批次信息
   */
  getPendingBatches(): Map<string, number> {
    const result = new Map<string, number>()
    this.pendingBatch.forEach((items, key) => {
      result.set(key, items.length)
    })
    return result
  }

  beforeRequest = async (config: InternalAxiosRequestConfig) => {
    if (!this.options.enabled || !this.instance) {
      return config
    }

    const groupKey = this.options.generateGroupKey(config)

    // 如果没有待处理的批次，创建新的批次并设置延迟发送
    if (!this.pendingBatch.has(groupKey)) {
      this.pendingBatch.set(groupKey, [])

      // 设置延迟发送定时器
      const timer = setTimeout(() => {
        this.sendBatch(groupKey)
      }, this.options.batchDelay)

      this.batchTimer.set(groupKey, timer)
    }

    // 获取当前批次
    const batch = this.pendingBatch.get(groupKey)!

    // 检查批次是否已满
    if (batch.length >= this.options.maxBatchSize) {
      // 批次已满，立即发送
      this.sendBatch(groupKey)
      // 重新创建批次
      this.pendingBatch.set(groupKey, [])
    }

    // 将当前请求添加到批次
    const batchItem = this.createBatchItem(config)
    this.pendingBatch.get(groupKey)!.push(batchItem)

    // 如果已在批次中，返回一个会被批处理拦截的 Promise
    if (batchItem.promise) {
      return batchItem.config
    }

    return config
  }

  afterResponse = (response: AxiosResponse) => {
    return response
  }

  onResponseError = (error: unknown) => {
    throw error
  }

  /**
   * 发送批处理请求
   */
  private sendBatch(groupKey: string): void {
    const batch = this.pendingBatch.get(groupKey)
    const timer = this.batchTimer.get(groupKey)

    if (!batch || batch.length === 0) {
      this.cleanup(groupKey, timer)
      return
    }

    // 清理定时器和批次
    this.cleanup(groupKey, timer)

    // Note: Batch processing needs server-side support
    // Currently just resolves pending requests
    batch.forEach(({ resolve }) => {
      resolve()
    })
  }

  /**
   * 创建批次项
   */
  private createBatchItem(config: InternalAxiosRequestConfig): BatchItem {
    return {
      config,
      resolve: () => {}
    }
  }

  /**
   * 清理批次
   */
  private cleanup(groupKey: string, timer?: ReturnType<typeof setTimeout>): void {
    if (timer) {
      clearTimeout(timer)
    }
    this.pendingBatch.delete(groupKey)
    this.batchTimer.delete(groupKey)
  }

  /**
   * 默认的分组 key 生成函数
   */
  private defaultGroupKey(config: InternalAxiosRequestConfig): string {
    // 使用 URL 路径作为分组 key，忽略查询参数
    const url = config.url || ''
    const path = url.split('?')[0]
    return `${config.method?.toUpperCase()}:${path}`
  }
}

interface BatchItem {
  config: InternalAxiosRequestConfig
  resolve: () => void
  promise?: Promise<unknown>
}

/**
 * 批量请求工具函数
 *
 * @description 等待多个 Promise 同时完成
 * @example
 * ```typescript
 * const results = await batchAll([request1, request2, request3])
 * ```
 */
export function batchAll<T>(promises: (T | Promise<T>)[]): Promise<T[]> {
  return Promise.all(promises)
}

/**
 * 批量请求结果展平工具
 *
 * @description 将参数数组展平为函数调用的参数
 * @example
 * ```typescript
 * batchAll([request1, request2]).then(batchSpread(handleResults))
 * ```
 */
export function batchSpread<T, R>(callback: (...args: T[]) => R): (array: T[]) => R {
  return function (array: T[]) {
    return callback(...array)
  }
}
