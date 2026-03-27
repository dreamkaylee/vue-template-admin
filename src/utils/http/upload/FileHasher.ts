import SparkMD5 from 'spark-md5'

export class FileHasher {
  /**
   * Calculate MD5 hash of a file efficiently using chunks.
   * @param file The file to hash
   * @param chunkSize Size of chunks to read (default 2MB)
   * @param onProgress Optional callback for progress (0-1)
   * @param signal Optional AbortSignal to cancel hashing
   * @returns Promise resolving to the MD5 hash string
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

      const spark = new SparkMD5.ArrayBuffer()
      const fileReader = new FileReader()
      const chunks = Math.ceil(file.size / chunkSize)
      let currentChunk = 0

      const onAbort = () => {
        fileReader.abort()
        reject(new Error('Hashing aborted'))
      }

      if (signal) {
        signal.addEventListener('abort', onAbort)
      }

      fileReader.onload = (e) => {
        if (e.target?.result) {
          spark.append(e.target.result as ArrayBuffer)
        }
        currentChunk++

        if (onProgress) {
          onProgress(currentChunk / chunks)
        }

        if (currentChunk < chunks) {
          loadNext()
        } else {
          if (signal) {
            signal.removeEventListener('abort', onAbort)
          }
          resolve(spark.end())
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
        const end = start + chunkSize >= file.size ? file.size : start + chunkSize
        fileReader.readAsArrayBuffer(file.slice(start, end))
      }

      loadNext()
    })
  }
}
