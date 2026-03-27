import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { ErrorHandlerPlugin } from '../plugins/ErrorHandlerPlugin'

export type UploadStatus =
  | 'pending'
  | 'hashing'
  | 'uploading'
  | 'paused'
  | 'completed'
  | 'error'
  | 'canceled'

export type ChunkStrategy = 'default' | 'chunked' | 'auto'

export interface FileUploadOptions {
  /**
   * Enable file upload handling for this request
   */
  enable?: boolean

  /**
   * Chunking strategy:
   * - 'default': Always use non-chunked upload.
   * - 'chunked': Always use chunked upload, ignoring thresholdSize.
   * - 'auto': Use chunked upload if file size > thresholdSize, otherwise non-chunked.
   */
  chunkStrategy?: ChunkStrategy

  /**
   * Unique identifier for the file (for resumable uploads).
   * If not provided, generated using MD5 hash (recommended) or fallback to name-size-lastModified.
   */
  fileId?: string

  /**
   * Custom function to generate fileId.
   * If provided, overrides default MD5/legacy generation.
   * Can be used to implement business logic (e.g. hash + userId).
   */
  fileIdGenerator?: (file: File) => Promise<string>

  /**
   * Threshold size in bytes to enable chunked upload.
   * Files smaller than this will use normal upload (no chunking, no overhead).
   * Default: 2 * 1024 * 1024 (2MB)
   */
  thresholdSize?: number

  /**
   * Force chunked upload even for small files.
   * Default: false
   */
  forceChunked?: boolean

  /**
   * Chunk size in bytes. Default: 1MB
   */
  chunkSize?: number

  /**
   * Concurrency limit for chunks of a single file (if parallel chunks enabled).
   * Note: Global queue concurrency is handled by the Manager.
   */
  chunkConcurrency?: number

  /**
   * Max retries per chunk. Default: 3
   */
  retries?: number

  /**
   * Custom validator. Return string (error message) if invalid, or true/null if valid.
   */
  validator?: (file: File) => string | boolean | null | undefined

  /**
   * Allowed mime types (e.g. ['image/png', 'application/pdf'])
   */
  allowedTypes?: string[]

  /**
   * Max file size in bytes
   */
  maxSize?: number

  /**
   * Check if file/chunks already exist on server.
   * Should return list of uploaded chunk indices or boolean (true=completed).
   */
  checkUploaded?: (
    fileId: string,
    file: File
  ) => Promise<number[] | boolean | { exist: boolean; url?: string; uploadedChunks?: number[] }>

  /**
   * Function to merge chunks after upload (if needed).
   */
  mergeRequest?: (fileId: string, file: File) => Promise<AxiosResponse>

  /**
   * Callback for overall file progress (0-1)
   */
  onProgress?: (progress: number, loaded: number, total: number) => void

  /**
   * Callback for hash calculation progress (0-1)
   */
  onHashProgress?: (progress: number) => void

  /**
   * Callback when status changes
   */
  onStatusChange?: (status: UploadStatus) => void
  errorHandler?: ErrorHandlerPlugin;
  userId?: string;
}

// Augment Axios Request Config
declare module 'axios' {
  interface AxiosRequestConfig {
    fileUploadOptions?: FileUploadOptions
  }
  interface InternalAxiosRequestConfig {
    fileUploadOptions?: FileUploadOptions
  }
}

export interface UploadTask {
  id: string
  file: File
  config: InternalAxiosRequestConfig
  options: FileUploadOptions
  status: UploadStatus
  progress: number
  uploadedChunks: Set<number>
  totalChunks: number
  chunks: Blob[]
  error?: Error
  abortController: AbortController
  promise: Promise<AxiosResponse>
  resolve: (value: AxiosResponse | PromiseLike<AxiosResponse>) => void
  reject: (reason?: unknown) => void
}
