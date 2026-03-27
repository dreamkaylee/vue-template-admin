/**
 * File Hash 计算工具
 *
 * 使用 Web Crypto API 计算文件的 SHA-256 哈希值
 *
 * @example
 * ```typescript
 * const hash = await FileHasher.calculateHash(file)
 * ```
 */

export class FileHasher {
  /**
   * Calculate SHA-256 hash of a file efficiently using chunks.
   * Uses Web Crypto API - no external dependencies.
   *
   * @param file The file to hash
   * @param chunkSize Size of chunks to read (default 2MB)
   * @param onProgress Optional callback for progress (0-1)
   * @param signal Optional AbortSignal to cancel hashing
   * @returns Promise resolving to the SHA-256 hash string (hex)
   */
  static async calculateHash(
    file: File,
    chunkSize = 2 * 1024 * 1024,
    onProgress?: (progress: number) => void,
    signal?: AbortSignal
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        return reject(new Error('Hashing aborted'))
      }

      const chunks = Math.ceil(file.size / chunkSize)
      let currentChunk = 0
      const hashBuffer: Uint8Array[] = []

      const fileReader = new FileReader()

      const onAbort = () => {
        fileReader.abort()
        reject(new Error('Hashing aborted'))
      }

      if (signal) {
        signal.addEventListener('abort', onAbort, { once: true })
      }

      fileReader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result && e.target.result instanceof ArrayBuffer) {
          hashBuffer.push(new Uint8Array(e.target.result))
        }
        currentChunk++

        if (onProgress) {
          onProgress(currentChunk / chunks)
        }

        if (currentChunk < chunks) {
          loadNext()
        } else {
          // Combine all chunks and compute hash using SHA-256
          const totalLength = hashBuffer.reduce((acc, arr) => acc + arr.length, 0)
          const combined = new Uint8Array(totalLength)
          let offset = 0
          for (const chunk of hashBuffer) {
            combined.set(chunk, offset)
            offset += chunk.length
          }

          crypto.subtle
            .digest('SHA-256', combined.buffer)
            .then((hashBuf) => {
              const hashArray = Array.from(new Uint8Array(hashBuf))
              const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
              if (signal) {
                signal.removeEventListener('abort', onAbort)
              }
              resolve(hashHex)
            })
            .catch(reject)
        }
      }

      fileReader.onerror = () => {
        if (signal) {
          signal.removeEventListener('abort', onAbort)
        }
        reject(new Error('File read error during hashing'))
      }

      function loadNext() {
        const start = currentChunk * chunkSize
        const end = Math.min(start + chunkSize, file.size)
        fileReader.readAsArrayBuffer(file.slice(start, end))
      }

      loadNext()
    })
  }
}
