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
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          用户名
        </label>
        <input
          v-model="form.username"
          type="text"
          placeholder="请输入用户名"
          class="login-input"
          :class="{ 'login-input--error': errors.username }"
        />
        <Transition name="error">
          <p v-if="errors.username" class="login-field__error">{{ errors.username }}</p>
        </Transition>
      </div>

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
          手机号或邮箱
        </label>
        <input
          v-model="form.contact"
          type="text"
          placeholder="请输入手机号或邮箱"
          class="login-input"
          :class="{ 'login-input--error': errors.contact }"
        />
        <Transition name="error">
          <p v-if="errors.contact" class="login-field__error">{{ errors.contact }}</p>
        </Transition>
      </div>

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
            @click="sendCode"
            :disabled="countdown > 0"
            class="login-input-group__btn"
          >
            {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
          </button>
        </div>
        <Transition name="error">
          <p v-if="errors.code" class="login-field__error">{{ errors.code }}</p>
        </Transition>
      </div>

      <button type="submit" class="login-btn login-btn--secondary">下一步</button>
    </form>

    <!-- Step 2: Password -->
    <form v-else-if="step === 2" key="r2" @submit.prevent="handleSubmit" class="space-y-4">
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
          密码
        </label>
        <div class="relative">
          <input
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="至少8位，含大小写字母和数字"
            class="login-input login-input--with-toggle"
            :class="{ 'login-input--error': errors.password }"
          />
          <button type="button" @click="showPassword = !showPassword" class="login-input__toggle">
            <svg
              v-if="!showPassword"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path
                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
              />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          </button>
        </div>
        <div v-if="form.password" class="login-strength">
          <div class="login-strength__bars">
            <div
              v-for="i in 3"
              :key="i"
              class="login-strength__bar"
              :style="{
                background:
                  i <= passwordStrength.level ? passwordStrength.color : 'var(--login-hover)'
              }"
            />
          </div>
          <span class="login-strength__label" :style="{ color: passwordStrength.color }">
            {{ passwordStrength.label }}
          </span>
        </div>
        <Transition name="error">
          <p v-if="errors.password" class="login-field__error">{{ errors.password }}</p>
        </Transition>
      </div>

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
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          确认密码
        </label>
        <div class="relative">
          <input
            v-model="form.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            placeholder="请再次输入密码"
            class="login-input login-input--with-toggle"
            :class="{ 'login-input--error': errors.confirmPassword }"
          />
          <button
            type="button"
            @click="showConfirmPassword = !showConfirmPassword"
            class="login-input__toggle"
          >
            <svg
              v-if="!showConfirmPassword"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path
                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
              />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          </button>
        </div>
        <Transition name="error">
          <p v-if="errors.confirmPassword" class="login-field__error">
            {{ errors.confirmPassword }}
          </p>
        </Transition>
      </div>

      <div class="space-y-1">
        <label class="login-checkbox">
          <input v-model="form.agree" type="checkbox" class="sr-only peer" />
          <div
            class="login-checkbox__box"
            :class="{ 'login-checkbox__box--checked': form.agree }"
            :style="errors.agree ? { borderColor: 'var(--color-danger)' } : undefined"
          >
            <svg
              v-if="form.agree"
              class="w-3 h-3 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <span class="login-checkbox__text">
            我已阅读并同意
            <button
              type="button"
              class="cursor-pointer hover:underline"
              style="color: var(--color-primary)"
            >
              用户协议
            </button>
            和
            <button
              type="button"
              class="cursor-pointer hover:underline"
              style="color: var(--color-primary)"
            >
              隐私政策
            </button>
          </span>
        </label>
        <Transition name="error">
          <p v-if="errors.agree" class="login-field__error">{{ errors.agree }}</p>
        </Transition>
      </div>

      <button type="submit" :disabled="isLoading" class="login-btn login-btn--secondary mt-1">
        <span v-if="isLoading" class="flex items-center justify-center gap-2">
          <svg
            class="w-4 h-4 animate-login-spin"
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
        style="background: rgba(16, 185, 129, 0.15)"
      >
        <svg
          class="w-8 h-8"
          style="color: var(--color-success)"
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
        <h3 class="text-lg font-bold" style="color: var(--login-text)">注册成功</h3>
        <p class="text-xs" style="color: var(--login-text-muted)">欢迎加入我们，请使用新账号登录</p>
        <p class="text-xs mt-2" style="color: var(--color-primary)">
          {{ successCountdown }}秒后自动返回登录...
        </p>
      </div>
      <button @click="emit('switchMode')" class="login-btn">立即返回登录</button>
    </div>
  </Transition>
</template>
