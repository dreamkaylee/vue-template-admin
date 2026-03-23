<script setup lang="ts">
  import { useCountdown } from '@/composables/useCountdown'
  import type { SmsForm } from '@/types/login'
  import { reactive, watch } from 'vue'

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
  const { countdown, start: startCountdown } = useCountdown()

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

  function handleSendCode(): void {
    if (!props.validatePhone(form.phone)) return
    startCountdown()
  }

  function handleSubmit(): void {
    emit('submit', { ...form })
  }
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-3">
    <!-- Phone -->
    <div class="space-y-1">
      <input
        v-model="form.phone"
        type="tel"
        placeholder="手机号"
        maxlength="11"
        class="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300 input-glow"
        :style="{
          background: 'var(--bg-input)',
          color: 'var(--text-primary)',
          border: '1.5px solid',
          borderColor: errors.phone ? 'var(--color-danger)' : 'var(--border-color)'
        }"
      />
      <Transition name="error">
        <p v-if="errors.phone" class="text-xs pl-1" :style="{ color: 'var(--color-danger)' }">
          {{ errors.phone }}
        </p>
      </Transition>
    </div>
    <!-- SMS Code -->
    <div class="space-y-1">
      <div class="flex gap-3">
        <input
          v-model="form.code"
          type="text"
          placeholder="验证码"
          maxlength="6"
          class="flex-1 px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300 input-glow"
          :style="{
            background: 'var(--bg-input)',
            color: 'var(--text-primary)',
            border: '1.5px solid',
            borderColor: errors.code ? 'var(--color-danger)' : 'var(--border-color)'
          }"
        />
        <button
          type="button"
          @click="handleSendCode"
          :disabled="countdown > 0"
          class="px-4 py-3 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-all duration-300"
          :style="{
            background: countdown > 0 ? 'var(--bg-input)' : 'var(--shadow-color)',
            color: countdown > 0 ? 'var(--text-muted)' : 'var(--color-primary)',
            border: '1.5px solid',
            borderColor: countdown > 0 ? 'var(--border-color)' : 'var(--color-primary)'
          }"
        >
          <Transition name="fade" mode="out-in">
            <span v-if="countdown > 0" key="c">{{ countdown }}s</span>
            <span v-else key="send">获取验证码</span>
          </Transition>
        </button>
      </div>
      <Transition name="error">
        <p v-if="errors.code" class="text-xs pl-1" :style="{ color: 'var(--color-danger)' }">
          {{ errors.code }}
        </p>
      </Transition>
    </div>
    <!-- Submit -->
    <button
      type="submit"
      :disabled="isLoading"
      class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn"
      :style="{
        background: isSuccess
          ? 'var(--color-success)'
          : 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))',
        opacity: isLoading ? 0.8 : 1
      }"
    >
      <Transition name="fade" mode="out-in">
        <span v-if="isLoading" key="l" class="flex items-center justify-center gap-2">
          <svg
            class="w-4 h-4 animate-spin"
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
