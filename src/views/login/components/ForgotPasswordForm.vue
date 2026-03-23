<script setup lang="ts">
  import { useCountdown } from '@/composables/useCountdown'
  import { usePasswordStrength } from '@/composables/usePasswordStrength'
  import { computed, onUnmounted, reactive, ref, watch } from 'vue'

  const SUCCESS_COUNTDOWN_SECONDS = 5

  const emit = defineEmits<{
    close: []
  }>()

  const step = ref<1 | 2 | 3 | 4>(1)
  const method = ref<'email' | 'phone'>('email')
  const contact = ref('')
  const code = ref('')
  const newPw = ref('')
  const confirmPw = ref('')
  const showNewPw = ref(false)
  const showConfirmPw = ref(false)
  const isLoading = ref(false)
  const errors = reactive<Record<string, string>>({})
  const successCountdown = ref(SUCCESS_COUNTDOWN_SECONDS)

  const { countdown, start: startCountdown } = useCountdown()
  const { getPasswordStrength } = usePasswordStrength()

  const newPasswordStrength = computed(() => getPasswordStrength(newPw.value))

  let successTimer: ReturnType<typeof setInterval> | null = null

  watch(contact, () => {
    delete errors.contact
  })
  watch(code, () => {
    delete errors.code
  })
  watch(newPw, () => {
    delete errors.newPw
  })
  watch(confirmPw, () => {
    delete errors.confirmPw
  })

  function selectMethod(m: 'email' | 'phone'): void {
    method.value = m
    contact.value = ''
    delete errors.contact
  }

  function goBackToEdit(): void {
    step.value = 1
    code.value = ''
    delete errors.code
  }

  function resendCode(): void {
    sendCode()
    code.value = ''
    delete errors.code
  }

  function validateContact(): boolean {
    delete errors.contact
    if (!contact.value.trim()) {
      errors.contact = method.value === 'email' ? '请输入邮箱地址' : '请输入手机号'
      return false
    }
    if (method.value === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.value)) {
      errors.contact = '请输入有效的邮箱地址'
      return false
    }
    if (method.value === 'phone' && !/^1[3-9]\d{9}$/.test(contact.value)) {
      errors.contact = '请输入有效的手机号'
      return false
    }
    return true
  }

  function sendCode(): void {
    if (!validateContact()) return
    startCountdown()
  }

  function nextStep(): void {
    if (step.value === 1) {
      if (!validateContact()) return
      sendCode()
      step.value = 2
    } else if (step.value === 2) {
      delete errors.code
      if (!code.value.trim()) {
        errors.code = '请输入验证码'
        return
      }
      if (!/^\d{6}$/.test(code.value)) {
        errors.code = '验证码为6位数字'
        return
      }
      step.value = 3
    }
  }

  async function submitPw(): Promise<void> {
    delete errors.newPw
    delete errors.confirmPw
    let ok = true
    if (!newPw.value) {
      errors.newPw = '请输入新密码'
      ok = false
    } else if (newPw.value.length < 8) {
      errors.newPw = '密码至少8个字符'
      ok = false
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPw.value)) {
      errors.newPw = '需包含大小写字母和数字'
      ok = false
    }
    if (!confirmPw.value) {
      errors.confirmPw = '请确认密码'
      ok = false
    } else if (newPw.value !== confirmPw.value) {
      errors.confirmPw = '两次密码输入不一致'
      ok = false
    }
    if (!ok) return
    isLoading.value = true
    await new Promise((r) => setTimeout(r, 1500))
    isLoading.value = false
    step.value = 4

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
        closeForm()
      } else {
        successCountdown.value = remain
      }
    }, 1000)
  }

  function closeForm(): void {
    emit('close')
  }

  onUnmounted(() => {
    if (successTimer) {
      clearInterval(successTimer)
      successTimer = null
    }
  })

  function maskContact(): string {
    if (method.value === 'email') {
      return contact.value.replace(/(.{3}).+(@.+)/, '$1***$2')
    }
    return contact.value.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
  }
</script>

<template>
  <Transition name="method" mode="out-in">
    <!-- Step 1: Enter contact -->
    <div v-if="step === 1" key="s1" class="space-y-4">
      <button
        @click="closeForm"
        type="button"
        class="text-xs cursor-pointer hover:underline mb-2 flex items-center gap-1"
        style="color: var(--login-text-muted)"
      >
        <svg
          class="w-3 h-3"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        返回登录
      </button>

      <div class="text-center space-y-1">
        <h3 class="text-lg font-bold" style="color: var(--login-text)">找回密码</h3>
        <p class="text-xs" style="color: var(--login-text-muted)">选择验证方式并填写信息</p>
      </div>

      <!-- Progress dots -->
      <div class="flex items-center justify-center gap-2">
        <div
          v-for="s in 4"
          :key="s"
          class="h-1.5 rounded-full transition-all duration-300"
          :style="{
            width: step === s ? '24px' : '8px',
            background: step >= s ? 'var(--color-primary)' : 'var(--login-hover)'
          }"
        />
      </div>

      <!-- Method toggle -->
      <div class="login-tabs">
        <button
          @click="selectMethod('email')"
          class="login-tabs__btn"
          :class="{ 'login-tabs__btn--active': method === 'email' }"
        >
          <span class="flex items-center justify-center gap-1.5">
            <svg
              class="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
              />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            邮箱验证
          </span>
        </button>
        <button
          @click="selectMethod('phone')"
          class="login-tabs__btn"
          :class="{ 'login-tabs__btn--active': method === 'phone' }"
        >
          <span class="flex items-center justify-center gap-1.5">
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
            手机验证
          </span>
        </button>
      </div>

      <div class="login-field">
        <input
          v-model="contact"
          :type="method === 'email' ? 'email' : 'tel'"
          :placeholder="method === 'email' ? '请输入注册邮箱' : '请输入注册手机号'"
          :maxlength="method === 'phone' ? 11 : undefined"
          class="login-input"
          :class="{ 'login-input--error': errors.contact }"
        />
        <Transition name="error">
          <p v-if="errors.contact" class="login-field__error">{{ errors.contact }}</p>
        </Transition>
      </div>

      <button @click="nextStep" class="login-btn">获取验证码</button>
    </div>

    <!-- Step 2: Enter code -->
    <div v-else-if="step === 2" key="s2" class="space-y-4">
      <div class="text-center space-y-1">
        <h3 class="text-lg font-bold" style="color: var(--login-text)">输入验证码</h3>
        <p class="text-xs" style="color: var(--login-text-muted)">
          验证码已发送至 {{ maskContact() }}
        </p>
      </div>

      <div class="flex items-center justify-center gap-2">
        <div
          v-for="s in 4"
          :key="s"
          class="h-1.5 rounded-full transition-all duration-300"
          :style="{
            width: step === s ? '24px' : '8px',
            background: step >= s ? 'var(--color-primary)' : 'var(--login-hover)'
          }"
        />
      </div>

      <div class="login-field">
        <input
          v-model="code"
          type="text"
          placeholder="6位验证码"
          maxlength="6"
          inputmode="numeric"
          class="login-input text-center tracking-[0.3em] font-mono text-lg"
          :class="{ 'login-input--error': errors.code }"
        />
        <Transition name="error">
          <p v-if="errors.code" class="login-field__error">{{ errors.code }}</p>
        </Transition>
      </div>

      <div class="flex items-center justify-between">
        <button
          @click="goBackToEdit"
          type="button"
          class="text-xs cursor-pointer hover:underline flex items-center gap-1"
          style="color: var(--login-text-muted)"
        >
          <svg
            class="w-3 h-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          返回修改
        </button>
        <button
          @click="resendCode"
          :disabled="countdown > 0"
          type="button"
          class="text-xs font-medium cursor-pointer transition-colors duration-200"
          :style="{ color: countdown > 0 ? 'var(--login-text-muted)' : 'var(--color-primary)' }"
        >
          {{ countdown > 0 ? countdown + 's 后重发' : '重新发送' }}
        </button>
      </div>

      <button @click="nextStep" class="login-btn">下一步</button>
    </div>

    <!-- Step 3: New password -->
    <div v-else-if="step === 3" key="s3" class="space-y-4">
      <div class="text-center space-y-1">
        <h3 class="text-lg font-bold" style="color: var(--login-text)">设置新密码</h3>
        <p class="text-xs" style="color: var(--login-text-muted)">请设置您的新密码</p>
      </div>

      <div class="flex items-center justify-center gap-2">
        <div
          v-for="s in 4"
          :key="s"
          class="h-1.5 rounded-full transition-all duration-300"
          :style="{
            width: step === s ? '24px' : '8px',
            background: step >= s ? 'var(--color-primary)' : 'var(--login-hover)'
          }"
        />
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
          新密码
        </label>
        <div class="relative">
          <input
            v-model="newPw"
            :type="showNewPw ? 'text' : 'password'"
            placeholder="至少8位，含大小写字母和数字"
            class="login-input login-input--with-toggle"
            :class="{ 'login-input--error': errors.newPw }"
          />
          <button type="button" @click="showNewPw = !showNewPw" class="login-input__toggle">
            <svg
              v-if="!showNewPw"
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
        <div v-if="newPw" class="login-strength">
          <div class="login-strength__bars">
            <div
              v-for="i in 3"
              :key="i"
              class="login-strength__bar"
              :style="{
                background:
                  i <= newPasswordStrength.level ? newPasswordStrength.color : 'var(--login-hover)'
              }"
            />
          </div>
          <span class="login-strength__label" :style="{ color: newPasswordStrength.color }">
            {{ newPasswordStrength.label }}
          </span>
        </div>
        <Transition name="error">
          <p v-if="errors.newPw" class="login-field__error">{{ errors.newPw }}</p>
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
            v-model="confirmPw"
            :type="showConfirmPw ? 'text' : 'password'"
            placeholder="请再次输入新密码"
            class="login-input login-input--with-toggle"
            :class="{ 'login-input--error': errors.confirmPw }"
          />
          <button type="button" @click="showConfirmPw = !showConfirmPw" class="login-input__toggle">
            <svg
              v-if="!showConfirmPw"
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
          <p v-if="errors.confirmPw" class="login-field__error">{{ errors.confirmPw }}</p>
        </Transition>
      </div>

      <button @click="submitPw" :disabled="isLoading" class="login-btn login-btn--secondary">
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
          提交中...
        </span>
        <span v-else>重置密码</span>
      </button>
    </div>

    <!-- Step 4: Success -->
    <div v-else-if="step === 4" key="s4" class="space-y-4 py-3 text-center">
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
        <h3 class="text-lg font-bold" style="color: var(--login-text)">密码重置成功</h3>
        <p class="text-xs" style="color: var(--login-text-muted)">请使用新密码登录</p>
        <p class="text-xs mt-2" style="color: var(--color-primary)">
          {{ successCountdown }}秒后自动返回登录...
        </p>
      </div>
      <button @click="closeForm" class="login-btn">立即返回登录</button>
    </div>
  </Transition>
</template>
