import axios, { type AxiosInstance, type AxiosResponse } from 'axios'
import {
  ErrorHandlerPlugin,
  UploadError,
  UploadErrorCode,
  type UploadErrorContext,
  type UploadHandleResult,
  type UploadPhase
} from '../plugins/ErrorHandlerPlugin'
import type { UploadStatus, UploadTask } from './types'

export class FileUploader {
  private errorHandler: ErrorHandlerPlugin

  constructor(
    private task: UploadTask,
    private axiosInstance: AxiosInstance
  ) {
    this.errorHandler = task.options.errorHandler ?? new ErrorHandlerPlugin()
  }

  async process(): Promise<AxiosResponse> {
    this.updateStatus('uploading')
    let phase: UploadPhase = 'process'
    try {
      // 1. Check existing chunks (Resume)
      if (this.task.options.checkUploaded) {
        phase = 'check_uploaded'
        const result = await this.task.options.checkUploaded(this.task.id, this.task.file)
        if (result === true) {
          this.task.progress = 1
          this.task.uploadedChunks = new Set(
            Array.from({ length: this.task.totalChunks }, (_, i) => i)
          )
          this.updateProgress()
          this.updateStatus('completed')
          return this.createMockResponse('File already uploaded')
        } else if (Array.isArray(result)) {
          this.task.uploadedChunks = new Set(result)
          this.updateProgress()
        }
      }

      // 2. Upload Chunks
      phase = 'chunk_upload'
      const chunkConcurrency = this.task.options.chunkConcurrency || 1
      const chunksToUpload = []

      for (let i = 0; i < this.task.totalChunks; i++) {
        if (!this.task.uploadedChunks.has(i)) {
          chunksToUpload.push(i)
        }
      }

      // console.log('Chunks to upload:', chunksToUpload);

      if (chunksToUpload.length === 0) {
        return this.finishUpload()
      }

      await this.runChunkPool(chunksToUpload, chunkConcurrency)

      if (this.task.status === 'paused' || this.task.status === 'canceled') {
        const cancelError = new axios.Cancel('Upload ' + this.task.status)
        await this.handleError(cancelError, {
          uploadPhase: 'process',
          errorCode: UploadErrorCode.UploadCanceled
        })
        return Promise.reject(cancelError)
      }

      phase = 'merge'
      return this.finishUpload()
    } catch (error: unknown) {
      if (axios.isCancel(error)) {
        this.updateStatus('canceled')
        const cancelResult = await this.handleError(error, {
          uploadPhase: 'process',
          errorCode: UploadErrorCode.UploadCanceled
        })
        return Promise.reject(this.applyHandleResult(error, cancelResult))
      }
      this.task.error = error instanceof Error ? error : new Error(String(error))
      this.updateStatus('error')
      const errorResult = await this.handleError(this.task.error, {
        uploadPhase: phase,
        errorCode: this.resolveErrorCode(error)
      })
      return Promise.reject(this.applyHandleResult(error, errorResult))
    }
  }

  private async runChunkPool(indices: number[], limit: number): Promise<unknown[]> {
    const results: Promise<unknown>[] = []
    const queue = [...indices]
    const executing: Map<number, Promise<unknown>> = new Map()

    while (queue.length > 0 || executing.size > 0) {
      // 启动新的 worker，直到达到限制或队列为空
      while (executing.size < limit && queue.length > 0) {
        if (this.task.status !== 'uploading') break

        const index = queue.shift()!
        const p = this.uploadChunkWithRetry(index)
          .then(() => {
            executing.delete(index)
          })
          .catch(() => {
            executing.delete(index)
          })

        executing.set(index, p)
        results.push(p)
      }

      // 等待任何一个完成
      if (executing.size > 0) {
        await Promise.race(Array.from(executing.values()))
      } else {
        break
      }
    }

    return Promise.all(results)
  }

  private async uploadChunkWithRetry(index: number): Promise<void> {
    const maxRetries = this.task.options.retries ?? 3
    let attempt = 0

    while (attempt <= maxRetries) {
      // Fixed: should be <= to allow initial attempt + retries? Or attempts count?
      // Usually retries=3 means 1 initial + 3 retries = 4 attempts.
      // Or 3 attempts total? "Max retries" usually means additional attempts.
      // Let's assume retries=0 means 1 attempt.
      // So attempt <= maxRetries.

      try {
        if (this.task.status !== 'uploading') return
        await this.uploadChunk(index)
        this.task.uploadedChunks.add(index)
        this.updateProgress()
        return
      } catch (err: unknown) {
        attempt++
        const result = await this.handleError(err, {
          uploadPhase: 'chunk_retry',
          retryCount: attempt,
          chunkIndex: index,
          errorCode: this.resolveErrorCode(err)
        })

        if (result.action === 'resume' && this.task.options.checkUploaded) {
          const resumeResult = await this.task.options.checkUploaded(this.task.id, this.task.file)
          if (Array.isArray(resumeResult)) {
            this.task.uploadedChunks = new Set(resumeResult)
            this.updateProgress()
            if (this.task.uploadedChunks.has(index)) return
          }
        }

        if (result.action === 'retry' && attempt <= maxRetries) {
          const delay = result.retryDelay ?? 50 * attempt
          await new Promise((r) => setTimeout(r, delay))
          continue
        }

        return Promise.reject(this.applyHandleResult(err, result))
      }
    }
  }

  private async uploadChunk(index: number): Promise<void> {
    const chunkSize = this.task.options.chunkSize || 1 * 1024 * 1024
    const start = index * chunkSize
    if (start >= this.task.file.size) {
      const rangeError = new UploadError(
        UploadErrorCode.UploadChunkOutOfRange,
        'Chunk index out of range'
      )
      return this.rejectWithError(rangeError, {
        uploadPhase: 'chunk_upload',
        errorCode: UploadErrorCode.UploadChunkOutOfRange,
        chunkIndex: index
      })
    }
    const end = Math.min(start + chunkSize, this.task.file.size)
    const chunk = this.task.file.slice(start, end)
    const formData = new FormData()
    formData.append('file', chunk)
    formData.append('chunkIndex', index.toString())
    formData.append('totalChunks', this.task.totalChunks.toString())
    formData.append('fileId', this.task.id)
    formData.append('filename', this.task.file.name)

    // Create a NEW config for the chunk request
    // 1. Remove fileUploadOptions to prevent plugin interception loop
    // 2. Remove adapter to prevent recursive adapter loop (we want the default adapter for chunks)
    const {
      fileUploadOptions: _fileUploadOptions,
      adapter: _adapter,
      ...baseConfig
    } = this.task.config

    // Explicitly set the adapter to undefined to force default behavior (which mock-adapter hooks into)
    // Note: In axios, if adapter is in config, it uses it. If undefined, it uses defaults.adapter.

    await this.axiosInstance.request({
      ...baseConfig,
      method: 'POST',
      data: formData,
      adapter: undefined, // Force usage of defaults.adapter (where mock resides)
      signal: this.task.abortController.signal,
      onUploadProgress: undefined // Clear progress listener for chunks to avoid confusion
    })
  }

  private resolveErrorCode(error: unknown): UploadErrorCode {
    if (error instanceof UploadError) return error.code
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') return UploadErrorCode.UploadNetworkTimeout
      if (error.message === 'Network Error') return UploadErrorCode.UploadNetworkTimeout
    }
    return UploadErrorCode.UploadUnknown
  }

  private async handleError(
    error: unknown,
    context: UploadErrorContext
  ): Promise<UploadHandleResult> {
    const fullContext: UploadErrorContext = {
      fileId: this.task.id,
      userId: this.task.options.userId,
      ...context
    }
    const record =
      error && typeof error === 'object' ? (error as Record<string, unknown>) : undefined
    const fallbackTrackingId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    try {
      const result = await this.errorHandler.handle(error, fullContext)
      const trackingId =
        (record?.trackingId as string | undefined) || result.trackingId || fallbackTrackingId
      if (record) {
        if (!record.trackingId) record.trackingId = trackingId
        if (!record.userMessage) record.userMessage = result.userMessage
        if (!record.errorCode) record.errorCode = result.errorCode
      }
      return trackingId === result.trackingId ? result : { ...result, trackingId }
    } catch {
      const fallbackHandler = new ErrorHandlerPlugin()
      const result = await fallbackHandler.handle(error, fullContext)
      const trackingId =
        (record?.trackingId as string | undefined) || result.trackingId || fallbackTrackingId
      if (record) {
        if (!record.trackingId) {
          record.trackingId = trackingId
        }
        if (!record.userMessage) {
          record.userMessage = result.userMessage
        }
        if (!record.errorCode) {
          record.errorCode = result.errorCode
        }
      }
      return trackingId === result.trackingId ? result : { ...result, trackingId }
    }
  }

  private async rejectWithError(error: unknown, context: UploadErrorContext): Promise<never> {
    const result = await this.handleError(error, context)
    return Promise.reject(this.applyHandleResult(error, result))
  }

  private applyHandleResult(error: unknown, result: UploadHandleResult): unknown {
    const fallbackTrackingId =
      result.trackingId || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    if (error && typeof error === 'object') {
      const record = error as Record<string, unknown>
      if (!record.trackingId) record.trackingId = fallbackTrackingId
      if (!record.userMessage) record.userMessage = result.userMessage
      if (!record.errorCode) record.errorCode = result.errorCode
      if (record.trackingId) return error
      const fallbackError = new Error(
        typeof record.message === 'string' && record.message ? record.message : result.userMessage
      )
      return Object.assign(fallbackError, record, {
        trackingId: fallbackTrackingId,
        userMessage: result.userMessage,
        errorCode: result.errorCode
      })
    }
    const fallback = new Error(String(error ?? result.userMessage))
    return Object.assign(fallback, {
      trackingId: fallbackTrackingId,
      userMessage: result.userMessage,
      errorCode: result.errorCode
    })
  }

  private async finishUpload(): Promise<AxiosResponse> {
    if (this.task.options.mergeRequest) {
      return this.task.options.mergeRequest(this.task.id, this.task.file)
    }
    this.updateStatus('completed')
    return this.createMockResponse('Upload completed')
  }

  private updateProgress(): void {
    const percent = this.task.uploadedChunks.size / this.task.totalChunks
    this.task.progress = percent
    if (this.task.options.onProgress) {
      this.task.options.onProgress(percent, this.task.uploadedChunks.size, this.task.totalChunks)
    }
  }

  private updateStatus(status: UploadStatus): void {
    this.task.status = status
    if (this.task.options.onStatusChange) {
      this.task.options.onStatusChange(status)
    }
  }

  private createMockResponse(data: unknown): AxiosResponse {
    return {
      data,
      status: 200,
      statusText: 'OK',
      headers: {},
      config: this.task.config
    }
  }
}
