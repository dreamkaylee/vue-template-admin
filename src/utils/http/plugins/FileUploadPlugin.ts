import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'
import { FileUploadManager } from '../upload/FileUploadManager'
import type { FileUploadOptions } from '../upload/types'

/**
 * 文件上传插件
 *
 * 提供文件上传功能，支持普通上传和分片上传两种模式。
 * 分片上传支持断点续传、并行上传、进度跟踪等高级特性。
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const fileUploadPlugin = new FileUploadPlugin({
 *   chunkSize: 1024 * 1024, // 1MB 分片大小
 *   thresholdSize: 5 * 1024 * 1024, // 5MB 以上启用分片上传
 *   onProgress: (percent, loaded, total) => {
 *     console.log(`上传进度: ${percent * 100}%`)
 *   }
 * }, 3) // 并发数为 3
 *
 * // 使用插件
 * axios.post('/upload', file, {
 *   fileUploadOptions: {
 *     enable: true,
 *     fileId: 'unique-file-id' // 可选，用于断点续传
 *   }
 * })
 * ```
 */
export class FileUploadPlugin implements IPlugin {
  name = 'FileUploadPlugin'
  private manager: FileUploadManager | null = null

  /**
   * @param globalOptions 全局上传配置选项
   * @param concurrency 分片上传并发数，默认 3
   */
  constructor(
    private globalOptions: Partial<FileUploadOptions> = {},
    private concurrency = 3
  ) {}

  onInstall(instance: AxiosInstance): void {
    this.manager = new FileUploadManager(instance, this.concurrency)
  }

  beforeRequest = async (
    config: InternalAxiosRequestConfig
  ): Promise<InternalAxiosRequestConfig> => {
    // Only intercept if fileUploadOptions is present AND data is a File object
    // or if the user explicitly wants to use the upload manager for this request.
    const options = config.fileUploadOptions

    if (options && options.enable) {
      if (!this.manager) {
        throw new Error('FileUploadPlugin not installed properly (manager missing)')
      }

      // We expect config.data to be the File object
      const file = config.data
      if (!(file instanceof File)) {
        // If it's not a File, maybe we ignore or throw?
        // Let's assume user passes File in data.
        return config
      }

      // Merge global options
      const finalOptions = { ...this.globalOptions, ...options }

      // We need to hijack the request execution.
      // We can do this by providing a custom adapter for THIS request.
      config.adapter = async (cfg: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
        return this.manager!.upload(cfg, file, finalOptions)
      }
    }

    return config
  }
}
