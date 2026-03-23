<script setup lang="ts">
  import { useCountdown } from '@/composables/useCountdown'
  import { usePasswordStrength } from '@/composables/usePasswordStrength'
  import type { RegisterForm as RegisterFormData } from '@/types/login'
  import { computed, onUnmounted, reactive, ref, watch } from 'vue'

  const SUCCESS_COUNTDOWN_SECONDS = 5

  const props = defineProps<{
    errors: Record<string, string>
    isLoading: boolean
    validateContact: (contact: string) => boolean
  }>()

  const emit = defineEmits<{
    submit: [form: RegisterFormData]
    switchMode: []
    clearError: [field: string]
    nextStep: []
  }>()

  const form = reactive<RegisterFormData>({
    username: '',
    contact: '',
    code: '',
    password: '',
    confirmPassword: '',
    agree: false
  })
  const showPassword = ref(false)
  const showConfirmPassword = ref(false)
  const step = ref<1 | 2 | 3>(1)
  const successCountdown = ref(SUCCESS_COUNTDOWN_SECONDS)

  const { countdown, start: startCountdown } = useCountdown()
  const { getPasswordStrength } = usePasswordStrength()

  const passwordStrength = computed(() => getPasswordStrength(form.password))

  let successTimer: ReturnType<typeof setInterval> | null = null

  watch(
    () => form.username,
    () => {
      emit('clearError', 'username')
    }
  )
  watch(
    () => form.contact,
    () => {
      emit('clearError', 'contact')
    }
  )
  watch(
    () => form.code,
    () => {
      emit('clearError', 'code')
    }
  )
  watch(
    () => form.password,
    () => {
      emit('clearError', 'password')
    }
  )
  watch(
    () => form.confirmPassword,
    () => {
      emit('clearError', 'confirmPassword')
    }
  )
  watch(
    () => form.agree,
    () => {
      emit('clearError', 'agree')
    }
  )

  function sendCode(): void {
    if (!props.validateContact(form.contact)) return
    startCountdown()
  }

  function nextStep(): void {
    emit('submit', { ...form })
  }

  function handleSubmit(): void {
    emit('submit', { ...form })
  }

  function advanceStep(): void {
    step.value = 2
  }

  function onSuccess(): void {
    step.value = 3
    const endTime = Date.now() + SUCCESS_COUNTDOWN_SECONDS * 1000
    successCountdown.value = SUCCESS_COUNTDOWN_SECONDS
    if (successTimer) clearInterval(successTimer)
    successTimer = setInterval(() => {
      const remain = Math.ceil((endTime - Date.now()) / 1000)
      if (remain <= 0) {
        if (successTimer) {
          clearInterval(successTimer)
          successTimer = null
        }
        emit('switchMode')
      } else {
        successCountdown.value = remain
      }
    }, 1000)
  }

  onUnmounted(() => {
    if (successTimer) {
      clearInterval(successTimer)
      successTimer = null
    }
  })

  defineExpose({ step, onSuccess, advanceStep })
</script>

<template>
  <Transition name="method" mode="out-in">
    <!-- Step 1: Basic Info -->
    <form v-if="step === 1" key="r1" @submit.prevent="nextStep" class="space-y-4">
      <div class="field-group">
        <label class="field-label">
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          用户名
        </label>
        <input
          v-model="form.username"
          type="text"
          placeholder="请输入用户名"
          class="field-input"
          :class="{ 'field-error': errors.username }"
        />
        <Transition name="error">
          <p v-if="errors.username" class="field-error-text">{{ errors.username }}</p>
        </Transition>
      </div>
      <div class="field-group">
        <label class="field-label">
          <svg
            class="w-3.5 h-3.5"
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
          手机号或邮箱
        </label>
        <input
          v-model="form.contact"
          type="text"
          placeholder="请输入手机号或邮箱"
          class="field-input"
          :class="{ 'field-error': errors.contact }"
        />
        <Transition name="error">
          <p v-if="errors.contact" class="field-error-text">{{ errors.contact }}</p>
        </Transition>
      </div>
      <div class="field-group">
        <label class="field-label">
          <svg
            class="w-3.5 h-3.5"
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
        <div class="flex gap-2">
          <input
            v-model="form.code"
            type="text"
            placeholder="6位验证码"
            maxlength="6"
            class="field-input flex-1"
            :class="{ 'field-error': errors.code }"
          />
          <button
            type="button"
            @click="sendCode"
            :disabled="countdown > 0"
            class="field-code-btn"
            :class="{ 'field-code-btn-disabled': countdown > 0 }"
          >
            {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
          </button>
        </div>
        <Transition name="error">
          <p v-if="errors.code" class="field-error-text">{{ errors.code }}</p>
        </Transition>
      </div>
      <button
        type="submit"
        class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn"
        :style="{
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))'
        }"
      >
        下一步
      </button>
    </form>

    <!-- Step 2: Password -->
    <form v-else-if="step === 2" key="r2" @submit.prevent="handleSubmit" class="space-y-4">
      <div class="field-group">
        <label class="field-label">
          <svg
            class="w-3.5 h-3.5"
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
          密码
        </label>
        <div class="relative">
          <input
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="至少8位，含大小写字母和数字"
            class="field-input pr-10"
            :class="{ 'field-error': errors.password }"
          />
          <button
            type="button"
            @click="showPassword = !showPassword"
            class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            :style="{ color: 'var(--text-muted)' }"
          >
            <svg
              v-if="!showPassword"
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg
              v-else
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
              />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          </button>
        </div>
        <div v-if="form.password" class="flex items-center gap-2 mt-1.5">
          <div class="flex gap-1 flex-1">
            <div
              v-for="i in 3"
              :key="i"
              class="h-1 flex-1 rounded-full transition-all duration-300"
              :style="{
                background: i <= passwordStrength.level ? passwordStrength.color : 'var(--bg-hover)'
              }"
            />
          </div>
          <span class="text-[11px] font-medium" :style="{ color: passwordStrength.color }">
            {{ passwordStrength.label }}
          </span>
        </div>
        <Transition name="error">
          <p v-if="errors.password" class="field-error-text">{{ errors.password }}</p>
        </Transition>
      </div>
      <div class="field-group">
        <label class="field-label">
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          确认密码
        </label>
        <div class="relative">
          <input
            v-model="form.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            placeholder="请再次输入密码"
            class="field-input pr-10"
            :class="{ 'field-error': errors.confirmPassword }"
          />
          <button
            type="button"
            @click="showConfirmPassword = !showConfirmPassword"
            class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            :style="{ color: 'var(--text-muted)' }"
          >
            <svg
              v-if="!showConfirmPassword"
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg
              v-else
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
              />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          </button>
        </div>
        <Transition name="error">
          <p v-if="errors.confirmPassword" class="field-error-text">{{ errors.confirmPassword }}</p>
        </Transition>
      </div>
      <div class="space-y-1">
        <label class="flex items-start gap-2 cursor-pointer">
          <div class="relative mt-0.5">
            <input v-model="form.agree" type="checkbox" class="sr-only peer" />
            <div
              class="w-4 h-4 rounded border-2 transition-all duration-200 peer-checked:border-transparent flex items-center justify-center"
              :style="{
                borderColor: errors.agree ? 'var(--color-danger)' : 'var(--border-color)',
                background: form.agree ? 'var(--color-primary)' : 'transparent'
              }"
            >
              <svg
                v-if="form.agree"
                class="w-2.5 h-2.5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <span class="text-xs" :style="{ color: 'var(--text-muted)' }">
            我已阅读并同意
            <button
              type="button"
              class="cursor-pointer hover:underline"
              :style="{ color: 'var(--color-primary)' }"
            >
              用户协议
            </button>
            和
            <button
              type="button"
              class="cursor-pointer hover:underline"
              :style="{ color: 'var(--color-primary)' }"
            >
              隐私政策
            </button>
          </span>
        </label>
        <Transition name="error">
          <p v-if="errors.agree" class="field-error-text">{{ errors.agree }}</p>
        </Transition>
      </div>
      <button
        type="submit"
        :disabled="isLoading"
        class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn mt-1"
        :style="{
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
          opacity: isLoading ? 0.8 : 1
        }"
      >
        <span v-if="isLoading" class="flex items-center justify-center gap-2">
          <svg
            class="w-4 h-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          注册中...
        </span>
        <span v-else>注 册</span>
      </button>
    </form>

    <!-- Step 3: Success -->
    <div v-else-if="step === 3" key="r3" class="space-y-4 py-3 text-center">
      <div
        class="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
        :style="{ background: 'rgba(16,185,129,0.15)' }"
      >
        <svg
          class="w-8 h-8"
          :style="{ color: 'var(--color-success)' }"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <div class="space-y-1">
        <h3 class="text-lg font-bold" :style="{ color: 'var(--text-primary)' }">注册成功</h3>
        <p class="text-xs" :style="{ color: 'var(--text-muted)' }">
          欢迎加入我们，请使用新账号登录
        </p>
        <p class="text-xs mt-2" :style="{ color: 'var(--color-primary)' }">
          {{ successCountdown }}秒后自动返回登录...
        </p>
      </div>
      <button
        @click="emit('switchMode')"
        class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn"
        :style="{
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))'
        }"
      >
        立即返回登录
      </button>
    </div>
  </Transition>
</template>
