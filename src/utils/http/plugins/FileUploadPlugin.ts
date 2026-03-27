import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { IPlugin } from '../types'
import { FileUploadManager } from '../upload/FileUploadManager'
import type { FileUploadOptions } from '../upload/types'

export class FileUploadPlugin implements IPlugin {
  name = 'FileUploadPlugin'
  private manager: FileUploadManager | null = null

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
