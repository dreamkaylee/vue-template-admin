<script setup lang="ts">
  import { useCountdown } from '@/composables/useCountdown'
  import { sendSmsCode } from '@/api/auth'
  import type { SmsForm } from '@/types/login'
  import { reactive, ref, watch } from 'vue'

  const props = defineProps<{
    errors: Record<string, string>
    isLoading: boolean
    isSuccess: boolean
    validatePhone: (phone: string) => boolean
  }>()

  const emit = defineEmits<{
    submit: [form: SmsForm]
    clearError: [field: string]
  }>()

  const form = reactive<SmsForm>({ phone: '', code: '' })
  const { countdown, start: startCountdown, reset: resetCountdown } = useCountdown()
  const isSendingCode = ref(false)

  watch(
    () => form.phone,
    () => {
      emit('clearError', 'phone')
    }
  )
  watch(
    () => form.code,
    () => {
      emit('clearError', 'code')
    }
  )

  function resetForm(): void {
    form.phone = ''
    form.code = ''
    resetCountdown()
  }

  async function handleSendCode(): Promise<void> {
    if (!props.validatePhone(form.phone)) return
    if (isSendingCode.value) return

    isSendingCode.value = true
    try {
      const result = await sendSmsCode(form.phone)
      if (result.success) {
        startCountdown()
        // 开发环境显示验证码
        if (result.code) {
          console.log('[SMS] 验证码:', result.code)
        }
      }
    } catch (error) {
      console.error('[SMS] 发送验证码失败:', error)
    } finally {
      isSendingCode.value = false
    }
  }

  function handleSubmit(): void {
    emit('submit', { ...form })
  }

  defineExpose({ resetForm })
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <!-- Phone -->
    <div class="login-field">
      <label class="login-field__label">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
        手机号
      </label>
      <input
        v-model="form.phone"
        type="tel"
        placeholder="请输入手机号"
        maxlength="11"
        class="login-input"
        :class="{ 'login-input--error': errors.phone }"
      />
      <Transition name="error">
        <p v-if="errors.phone" class="login-field__error">{{ errors.phone }}</p>
      </Transition>
    </div>

    <!-- SMS Code — compound input+button -->
    <div class="login-field">
      <label class="login-field__label">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        验证码
      </label>
      <div class="login-input-group" :class="{ 'login-input-group--error': errors.code }">
        <input
          v-model="form.code"
          type="text"
          placeholder="请输入6位验证码"
          maxlength="6"
          inputmode="numeric"
          class="login-input"
        />
        <button
          type="button"
          @click="handleSendCode"
          :disabled="countdown > 0"
          class="login-input-group__btn"
        >
          <Transition name="fade" mode="out-in">
            <span v-if="countdown > 0" key="c" class="tabular-nums">{{ countdown }}s</span>
            <span v-else key="send">获取验证码</span>
          </Transition>
        </button>
      </div>
      <Transition name="error">
        <p v-if="errors.code" class="login-field__error">{{ errors.code }}</p>
      </Transition>
    </div>

    <!-- Submit -->
    <button
      type="submit"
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
          登录成功
        </span>
        <span v-else>登 录</span>
      </Transition>
    </button>
  </form>
</template>
