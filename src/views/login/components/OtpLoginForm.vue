<script setup lang="ts">
  import { useOtp } from '@/composables/useOtp'

  defineProps<{
    isLoading: boolean
    isSuccess: boolean
  }>()

  const emit = defineEmits<{
    submit: [code: string[]]
  }>()

  const {
    otpCode,
    otpError,
    handleOtpInput,
    handleOtpKeydown,
    handleOtpPaste,
    setOtpRef,
    resetOtp
  } = useOtp()

  function handleSubmit(): void {
    const joined = otpCode.join('')
    if (joined.length !== 6) {
      otpError.value = '请输入完整的6位验证码'
      return
    }
    emit('submit', [...otpCode])
  }

  defineExpose({ resetOtp })
</script>

<template>
  <div class="space-y-5">
    <div class="text-center space-y-1.5">
      <div
        class="w-12 h-12 rounded-xl mx-auto flex items-center justify-center mb-3"
        style="background: color-mix(in srgb, var(--color-primary) 15%, transparent)"
      >
        <svg
          class="w-6 h-6"
          style="color: var(--color-primary)"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"
          />
        </svg>
      </div>
      <p class="text-sm font-medium" style="color: var(--login-text)">输入动态口令</p>
      <p class="text-xs" style="color: var(--login-text-muted)">打开身份验证器应用，输入6位口令</p>
    </div>

    <!-- OTP inputs -->
    <div class="login-otp">
      <input
        v-for="(_, i) in otpCode"
        :key="i"
        :ref="(el) => setOtpRef(el as HTMLInputElement, i)"
        type="text"
        inputmode="numeric"
        maxlength="1"
        :value="otpCode[i]"
        @input="handleOtpInput(i, $event)"
        @keydown="handleOtpKeydown(i, $event)"
        @paste="handleOtpPaste"
        class="login-otp__input"
        :class="{
          'login-otp__input--filled': otpCode[i],
          'login-otp__input--error': otpError,
          'animate-login-shake': otpError
        }"
      />
    </div>

    <Transition name="error">
      <p v-if="otpError" class="text-xs text-center" style="color: var(--color-danger)">
        {{ otpError }}
      </p>
    </Transition>

    <!-- Submit -->
    <button
      @click="handleSubmit"
      :disabled="isLoading"
      class="login-btn"
      :class="{ 'login-btn--success': isSuccess }"
    >
      <Transition name="fade" mode="out-in">
        <span v-if="isLoading" key="l" class="flex items-center justify-center gap-2">
          <svg
            class="w-4 h-4 animate-login-spin"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          验证中...
        </span>
        <span v-else-if="isSuccess" key="s" class="flex items-center justify-center gap-2">
          <svg
            class="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          验证通过
        </span>
        <span v-else>验 证</span>
      </Transition>
    </button>
  </div>
</template>
