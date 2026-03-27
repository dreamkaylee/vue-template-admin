import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { FileHasher } from './FileHasher'
import { FileUploader } from './FileUploader'
import type { FileUploadOptions, UploadTask } from './types'

export class FileUploadManager {
  private queue: UploadTask[] = []
  private activeCount = 0
  private concurrency = 3

  constructor(
    private instance: AxiosInstance,
    concurrency = 3
  ) {
    this.concurrency = concurrency
  }

  public async upload(
    config: InternalAxiosRequestConfig,
    file: File,
    options: FileUploadOptions
  ): Promise<AxiosResponse> {
    // 1. Validation
    this.validate(file, options)

    // 2. Calculate Hash (Instant Upload Support)
    // Calculate hash for all uploads to attach X-File-Hash header
    if (options.onStatusChange) options.onStatusChange('hashing')

    const hashThreshold = 200 * 1024 * 1024 // 200MB
    const abortSignal = config.signal

    const hash = await FileHasher.calculateHash(
      file,
      2 * 1024 * 1024,
      file.size > hashThreshold
        ? (progress) => {
            if (options.onHashProgress) {
              options.onHashProgress(progress)
            }
          }
        : undefined,
      abortSignal as AbortSignal | undefined
    )

    // Attach hash to headers
    config.headers = config.headers || {}
    config.headers['X-File-Hash'] = hash

    // 3. Decide Strategy (Normal vs Chunked)
    const strategy = options.chunkStrategy || 'auto'
    const threshold = options.thresholdSize || 2 * 1024 * 1024

    let isChunked = false
    if (strategy === 'chunked') {
      isChunked = true
    } else if (strategy === 'auto') {
      isChunked = file.size > threshold
    } else {
      // strategy === 'default'
      isChunked = false
    }

    if (!isChunked) {
      return this.uploadNormal(config, file, options)
    }

    // 4. Chunked Upload Flow
    const task = this.createInitialTask(config, file, options)

    // Link config.signal to task.abortController
    const signal = config.signal
    if (signal && typeof signal.addEventListener === 'function') {
      const abortHandler = () => {
        task.abortController.abort()
      }
      signal.addEventListener('abort', abortHandler)
      // Remove listener when task is settled
      task.promise.finally(() => {
        if (typeof signal.removeEventListener === 'function') {
          signal.removeEventListener('abort', abortHandler)
        }
      })
    }

    // Set task ID
    if (options.fileId) {
      task.id = options.fileId
    } else if (options.fileIdGenerator) {
      task.id = await options.fileIdGenerator(file)
    } else {
      task.id = `${hash}-${file.size}`
    }

    this.queue.push(task)
    this.processQueue()

    return task.promise
  }

  private async uploadNormal(
    config: InternalAxiosRequestConfig,
    file: File,
    options: FileUploadOptions
  ): Promise<AxiosResponse> {
    // Simple upload using original axios instance (but avoiding plugin recursion)
    // We need to construct FormData manually if needed, or just pass file.
    // The FileUploadPlugin hijacked the adapter, so we need to bypass that hijack.
    // But wait, the hijack is in the plugin's `beforeRequest` which sets `config.adapter`.
    // If we call `this.instance.request`, it triggers interceptors again.

    const {
      fileUploadOptions: _fileUploadOptions,
      adapter: _adapter,
      headers,
      ...baseConfig
    } = config
    const formData = new FormData()
    formData.append('file', file)

    // Filter out content-type if it's set to something else (e.g. application/json)
    // to let the browser set the correct multipart/form-data boundary
    const finalHeaders = { ...headers }
    if (finalHeaders['Content-Type'] || finalHeaders['content-type']) {
      delete finalHeaders['Content-Type']
      delete finalHeaders['content-type']
    }

    // Support onProgress
    const onUploadProgress = (e: { total?: number; loaded: number }) => {
      if (options.onProgress && e.total) {
        options.onProgress(e.loaded / e.total, e.loaded, e.total)
      }
    }

    if (options.onStatusChange) options.onStatusChange('uploading')

    try {
      const response = await this.instance.request({
        ...baseConfig,
        method: 'POST',
        data: formData,
        headers: finalHeaders,
        onUploadProgress,
        // Ensure we don't trigger the plugin again and use the default adapter
        fileUploadOptions: undefined,
        adapter: undefined
      })

      if (options.onStatusChange) options.onStatusChange('completed')
      return response
    } catch (error) {
      if (options.onStatusChange) options.onStatusChange('error')
      throw error
    }
  }

  private validate(file: File, options: FileUploadOptions): void {
    if (options.maxSize && file.size > options.maxSize) {
      throw new Error(`File size exceeds limit of ${options.maxSize} bytes`)
    }

    if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} not allowed`)
    }

    if (options.validator) {
      const result = options.validator(file)
      if (typeof result === 'string') {
        throw new Error(result)
      }
      if (result === false) {
        throw new Error('File validation failed')
      }
    }
  }

  private createInitialTask(
    config: InternalAxiosRequestConfig,
    file: File,
    options: FileUploadOptions
  ): UploadTask {
    const chunkSize = options.chunkSize || 1 * 1024 * 1024 // 1MB default per requirements
    const totalChunks = Math.ceil(file.size / chunkSize)
    const chunks: Blob[] = []

    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      chunks.push(file.slice(start, end))
    }

    let resolveFn: ((value: AxiosResponse | PromiseLike<AxiosResponse>) => void) | undefined
    let rejectFn: ((reason?: unknown) => void) | undefined
    const promise = new Promise<AxiosResponse>((resolve, reject) => {
      resolveFn = resolve
      rejectFn = reject
    })

    if (!resolveFn || !rejectFn) {
      throw new Error('Failed to create promise resolvers')
    }

    return {
      id: '',
      file,
      config,
      options,
      status: 'pending',
      progress: 0,
      uploadedChunks: new Set(),
      totalChunks,
      chunks,
      abortController: new AbortController(),
      promise,
      resolve: resolveFn,
      reject: rejectFn
    }
  }

  private async processQueue(): Promise<void> {
    if (this.activeCount >= this.concurrency) return

    const pendingTask = this.queue.find((t) => t.status === 'pending')
    if (!pendingTask) return

    this.activeCount++

    try {
      const uploader = new FileUploader(pendingTask, this.instance)
      const response = await uploader.process()
      pendingTask.resolve(response)
    } catch (error) {
      pendingTask.reject(error)
    } finally {
      this.activeCount--
      this.processQueue()
    }
  }
}
