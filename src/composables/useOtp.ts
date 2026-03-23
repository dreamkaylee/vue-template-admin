import { reactive, ref } from 'vue'

export function useOtp(length = 6) {
  const otpCode = reactive<string[]>(Array.from({ length }, () => ''))
  const otpInputRefs = ref<HTMLInputElement[]>([])
  const otpError = ref('')

  function handleOtpInput(index: number, event: Event): void {
    const target = event.target as HTMLInputElement
    const val = target.value.replace(/\D/g, '')
    target.value = val.slice(-1)
    otpCode[index] = val.slice(-1)
    otpError.value = ''
    if (val && index < length - 1) {
      requestAnimationFrame(() => {
        otpInputRefs.value[index + 1]?.focus()
      })
    }
  }

  function handleOtpKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !otpCode[index] && index > 0) {
      requestAnimationFrame(() => {
        otpInputRefs.value[index - 1]?.focus()
      })
    }
  }

  function handleOtpPaste(event: ClipboardEvent): void {
    event.preventDefault()
    const pasted = event.clipboardData?.getData('text')?.replace(/\D/g, '') ?? ''
    for (let i = 0; i < length; i++) {
      otpCode[i] = pasted[i] ?? ''
    }
    const focusIdx = Math.min(pasted.length, length - 1)
    requestAnimationFrame(() => {
      otpInputRefs.value[focusIdx]?.focus()
    })
  }

  function setOtpRef(el: HTMLInputElement | null, index: number): void {
    if (el) otpInputRefs.value[index] = el
  }

  function resetOtp(): void {
    for (let i = 0; i < length; i++) otpCode[i] = ''
    otpError.value = ''
  }

  return {
    otpCode,
    otpInputRefs,
    otpError,
    handleOtpInput,
    handleOtpKeydown,
    handleOtpPaste,
    setOtpRef,
    resetOtp
  }
}
