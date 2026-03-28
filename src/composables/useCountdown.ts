import { onUnmounted, ref } from 'vue'

export function useCountdown(duration = 60) {
  const countdown = ref(0)
  let timer: ReturnType<typeof setInterval> | null = null
  const onFinishRef = ref<(() => void) | null>(null)

  function start(onFinish?: () => void): void {
    if (timer) clearInterval(timer)
    // store the latest onFinish callback in a ref to avoid stale closures
    onFinishRef.value = onFinish ?? null
    const endTime = Date.now() + duration * 1000
    countdown.value = duration
    timer = setInterval(() => {
      const remain = Math.ceil((endTime - Date.now()) / 1000)
      if (remain <= 0) {
        countdown.value = 0
        if (timer) {
          clearInterval(timer)
          timer = null
        }
        // invoke the latest callback if it exists
        onFinishRef.value?.()
      } else {
        countdown.value = remain
      }
    }, 1000)
  }

  function stop(): void {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    countdown.value = 0
  }

  function reset(): void {
    stop()
  }

  onUnmounted(() => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    // clear potential callback reference to prevent memory leaks or stale access
    onFinishRef.value = null
  })

  return { countdown, start, stop, reset }
}
