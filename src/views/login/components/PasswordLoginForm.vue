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

  function handleSubmit(): void {
    emit('submit', { ...form })
  }
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-3">
    <!-- Username -->
    <div class="space-y-1">
      <input
        v-model="form.username"
        type="text"
        placeholder="用户名 / 邮箱"
        class="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300 input-glow"
        :style="{
          background: 'var(--bg-input)',
          color: 'var(--text-primary)',
          border: '1.5px solid',
          borderColor: errors.username ? 'var(--color-danger)' : 'var(--border-color)'
        }"
      />
      <Transition name="error">
        <p v-if="errors.username" class="text-xs pl-1" :style="{ color: 'var(--color-danger)' }">
          {{ errors.username }}
        </p>
      </Transition>
    </div>
    <!-- Password -->
    <div class="space-y-1">
      <div class="relative">
        <input
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="密码"
          class="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none transition-all duration-300 input-glow"
          :style="{
            background: 'var(--bg-input)',
            color: 'var(--text-primary)',
            border: '1.5px solid',
            borderColor: errors.password ? 'var(--color-danger)' : 'var(--border-color)'
          }"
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
      <Transition name="error">
        <p v-if="errors.password" class="text-xs pl-1" :style="{ color: 'var(--color-danger)' }">
          {{ errors.password }}
        </p>
      </Transition>
    </div>
    <!-- Remember & Forgot -->
    <div class="flex items-center justify-between text-xs">
      <label class="flex items-center gap-2 cursor-pointer">
        <div class="relative">
          <input v-model="form.remember" type="checkbox" class="sr-only peer" />
          <div
            class="w-4 h-4 rounded border-2 transition-all duration-200 peer-checked:border-transparent flex items-center justify-center"
            :style="{
              borderColor: 'var(--border-color)',
              background: form.remember ? 'var(--color-primary)' : 'transparent'
            }"
          >
            <svg
              v-if="form.remember"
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
        <span :style="{ color: 'var(--text-muted)' }">记住我</span>
      </label>
      <button
        type="button"
        @click="emit('openForgot')"
        class="cursor-pointer hover:underline"
        :style="{ color: 'var(--color-primary)' }"
      >
        忘记密码？
      </button>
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
