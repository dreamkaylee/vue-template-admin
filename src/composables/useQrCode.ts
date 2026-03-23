import { onUnmounted, ref } from 'vue'

export type QrStatus = 'loading' | 'ready' | 'scanned' | 'expired'

export function useQrCode() {
  const qrStatus = ref<QrStatus>('loading')
  const qrCountdown = ref(120)
  const qrProgress = ref(100)
  const qrValue = ref('')
  let qrTimeout: ReturnType<typeof setTimeout> | null = null
  let qrRafId: number | null = null
  let qrEndTime = 0

  function generateToken(): string {
    return Array.from(
      { length: 32 },
      () =>
        'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[
          Math.floor(Math.random() * 62)
        ]
    ).join('')
  }

  function clearQrTimers(): void {
    if (qrTimeout) {
      clearTimeout(qrTimeout)
      qrTimeout = null
    }
    if (qrRafId) {
      cancelAnimationFrame(qrRafId)
      qrRafId = null
    }
  }

  function updateQrProgress(): void {
    if (qrStatus.value !== 'ready') return
    const remain = qrEndTime - Date.now()
    if (remain <= 0) {
      qrProgress.value = 0
      qrCountdown.value = 0
      qrStatus.value = 'expired'
      clearQrTimers()
    } else {
      qrProgress.value = (remain / 120000) * 100
      qrCountdown.value = Math.ceil(remain / 1000)
      qrRafId = requestAnimationFrame(updateQrProgress)
    }
  }

  function initQrCode(): void {
    clearQrTimers()
    qrStatus.value = 'loading'
    qrCountdown.value = 120
    qrProgress.value = 100
    qrValue.value = `https://nexus.app/login/${generateToken()}`
    qrTimeout = setTimeout(() => {
      qrStatus.value = 'ready'
      qrEndTime = Date.now() + 120000
      qrRafId = requestAnimationFrame(updateQrProgress)
    }, 1000)
  }

  function refreshQrCode(): void {
    initQrCode()
  }

  function simulateQrScan(): void {
    qrStatus.value = 'scanned'
    clearQrTimers()
  }

  onUnmounted(() => {
    clearQrTimers()
  })

  return {
    qrStatus,
    qrCountdown,
    qrProgress,
    qrValue,
    initQrCode,
    refreshQrCode,
    simulateQrScan,
    clearQrTimers
  }
}
