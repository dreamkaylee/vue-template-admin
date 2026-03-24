<script setup lang="ts">
  import type { LoginForm } from '@/types/login'
  import { reactive, ref, watch } from 'vue'

  defineProps<{
    errors: Record<string, string>
    isLoading: boolean
    isSuccess: boolean
  }>()

  const emit = defineEmits<{
    submit: [form: LoginForm]
    openForgot: []
    clearError: [field: string]
  }>()

  const form = reactive<LoginForm>({ username: '', password: '', remember: false })
  const showPassword = ref(false)

  watch(
    () => form.username,
    () => {
      emit('clearError', 'username')
    }
  )
  watch(
    () => form.password,
    () => {
      emit('clearError', 'password')
    }
  )

  function resetForm(): void {
    form.username = ''
    form.password = ''
    form.remember = false
    showPassword.value = false
  }

  function handleSubmit(): void {
    emit('submit', { ...form })
  }

  defineExpose({ resetForm })
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <!-- Username -->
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
        用户名 / 邮箱
      </label>
      <input
        v-model="form.username"
        type="text"
        placeholder="请输入用户名或邮箱"
        class="login-input"
        :class="{ 'login-input--error': errors.username }"
      />
      <Transition name="error">
        <p v-if="errors.username" class="login-field__error">{{ errors.username }}</p>
      </Transition>
    </div>

    <!-- Password -->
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
          placeholder="请输入密码"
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
      <Transition name="error">
        <p v-if="errors.password" class="login-field__error">{{ errors.password }}</p>
      </Transition>
    </div>

    <!-- Remember & Forgot -->
    <div class="flex items-center justify-between">
      <label class="login-checkbox">
        <input v-model="form.remember" type="checkbox" class="sr-only peer" />
        <div class="login-checkbox__box" :class="{ 'login-checkbox__box--checked': form.remember }">
          <svg
            v-if="form.remember"
            class="w-3 h-3 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <span class="login-checkbox__text">记住我</span>
      </label>
      <button
        type="button"
        @click="emit('openForgot')"
        class="text-xs font-medium cursor-pointer hover:underline transition-colors duration-200"
        style="color: var(--color-primary)"
      >
        忘记密码？
      </button>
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
