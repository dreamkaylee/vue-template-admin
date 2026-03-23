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
        class="text-xs cursor-pointer hover:underline mb-2"
        :style="{ color: 'var(--text-muted)' }"
      >
        ← 返回登录
      </button>
      <div class="text-center space-y-1">
        <h3 class="text-lg font-bold" :style="{ color: 'var(--text-primary)' }">找回密码</h3>
        <p class="text-xs" :style="{ color: 'var(--text-muted)' }">选择验证方式并填写信息</p>
      </div>
      <div class="flex items-center justify-center gap-2">
        <div
          v-for="s in 4"
          :key="s"
          class="h-1.5 rounded-full transition-all duration-300"
          :style="{
            width: step === s ? '24px' : '8px',
            background: step >= s ? 'var(--color-primary)' : 'var(--bg-hover)'
          }"
        />
      </div>
      <div class="flex gap-1 p-1 rounded-lg" :style="{ background: 'var(--bg-input)' }">
        <button
          @click="selectMethod('email')"
          class="flex-1 py-2 rounded-md text-xs font-medium transition-all duration-200 cursor-pointer"
          :style="
            method === 'email'
              ? {
                  background: 'var(--bg-card)',
                  color: 'var(--color-primary)',
                  boxShadow: '0 1px 6px var(--shadow-color)'
                }
              : { color: 'var(--text-muted)' }
          "
        >
          📧 邮箱验证
        </button>
        <button
          @click="selectMethod('phone')"
          class="flex-1 py-2 rounded-md text-xs font-medium transition-all duration-200 cursor-pointer"
          :style="
            method === 'phone'
              ? {
                  background: 'var(--bg-card)',
                  color: 'var(--color-primary)',
                  boxShadow: '0 1px 6px var(--shadow-color)'
                }
              : { color: 'var(--text-muted)' }
          "
        >
          📱 手机验证
        </button>
      </div>
      <div class="space-y-1">
        <input
          v-model="contact"
          :type="method === 'email' ? 'email' : 'tel'"
          :placeholder="method === 'email' ? '请输入注册邮箱' : '请输入注册手机号'"
          :maxlength="method === 'phone' ? 11 : undefined"
          class="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-300 input-glow"
          :style="{
            background: 'var(--bg-input)',
            color: 'var(--text-primary)',
            border: '1.5px solid',
            borderColor: errors.contact ? 'var(--color-danger)' : 'var(--border-color)'
          }"
        />
        <Transition name="error">
          <p v-if="errors.contact" class="text-xs pl-1" :style="{ color: 'var(--color-danger)' }">
            {{ errors.contact }}
          </p>
        </Transition>
      </div>
      <button
        @click="nextStep"
        class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn"
        :style="{
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))'
        }"
      >
        获取验证码
      </button>
    </div>

    <!-- Step 2: Enter code -->
    <div v-else-if="step === 2" key="s2" class="space-y-4">
      <div class="text-center space-y-1">
        <h3 class="text-lg font-bold" :style="{ color: 'var(--text-primary)' }">输入验证码</h3>
        <p class="text-xs" :style="{ color: 'var(--text-muted)' }">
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
            background: step >= s ? 'var(--color-primary)' : 'var(--bg-hover)'
          }"
        />
      </div>
      <div class="space-y-1">
        <input
          v-model="code"
          type="text"
          placeholder="6位验证码"
          maxlength="6"
          inputmode="numeric"
          class="w-full px-4 py-3 rounded-xl outline-none transition-all duration-300 input-glow text-center tracking-[0.3em] font-mono text-lg"
          :style="{
            background: 'var(--bg-input)',
            color: 'var(--text-primary)',
            border: '1.5px solid',
            borderColor: errors.code ? 'var(--color-danger)' : 'var(--border-color)'
          }"
        />
        <Transition name="error">
          <p v-if="errors.code" class="text-xs pl-1" :style="{ color: 'var(--color-danger)' }">
            {{ errors.code }}
          </p>
        </Transition>
      </div>
      <div class="flex items-center justify-between">
        <button
          @click="goBackToEdit"
          type="button"
          class="text-xs cursor-pointer hover:underline"
          :style="{ color: 'var(--text-muted)' }"
        >
          ← 返回修改
        </button>
        <button
          @click="resendCode"
          :disabled="countdown > 0"
          type="button"
          class="text-xs font-medium cursor-pointer transition-colors duration-200"
          :style="{ color: countdown > 0 ? 'var(--text-muted)' : 'var(--color-primary)' }"
        >
          {{ countdown > 0 ? countdown + 's 后重发' : '重新发送' }}
        </button>
      </div>
      <button
        @click="nextStep"
        class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn"
        :style="{
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))'
        }"
      >
        下一步
      </button>
    </div>

    <!-- Step 3: New password -->
    <div v-else-if="step === 3" key="s3" class="space-y-4">
      <div class="text-center space-y-1">
        <h3 class="text-lg font-bold" :style="{ color: 'var(--text-primary)' }">设置新密码</h3>
        <p class="text-xs" :style="{ color: 'var(--text-muted)' }">请设置您的新密码</p>
      </div>
      <div class="flex items-center justify-center gap-2">
        <div
          v-for="s in 4"
          :key="s"
          class="h-1.5 rounded-full transition-all duration-300"
          :style="{
            width: step === s ? '24px' : '8px',
            background: step >= s ? 'var(--color-primary)' : 'var(--bg-hover)'
          }"
        />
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
          新密码
        </label>
        <div class="relative">
          <input
            v-model="newPw"
            :type="showNewPw ? 'text' : 'password'"
            placeholder="至少8位，含大小写字母和数字"
            class="field-input pr-10"
            :class="{ 'field-error': errors.newPw }"
          />
          <button
            type="button"
            @click="showNewPw = !showNewPw"
            class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            :style="{ color: 'var(--text-muted)' }"
          >
            <svg
              v-if="!showNewPw"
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
        <div v-if="newPw" class="flex items-center gap-2 mt-1.5">
          <div class="flex gap-1 flex-1">
            <div
              v-for="i in 3"
              :key="i"
              class="h-1 flex-1 rounded-full transition-all duration-300"
              :style="{
                background:
                  i <= newPasswordStrength.level ? newPasswordStrength.color : 'var(--bg-hover)'
              }"
            />
          </div>
          <span class="text-[11px] font-medium" :style="{ color: newPasswordStrength.color }">
            {{ newPasswordStrength.label }}
          </span>
        </div>
        <Transition name="error">
          <p v-if="errors.newPw" class="field-error-text">{{ errors.newPw }}</p>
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
            v-model="confirmPw"
            :type="showConfirmPw ? 'text' : 'password'"
            placeholder="请再次输入新密码"
            class="field-input pr-10"
            :class="{ 'field-error': errors.confirmPw }"
          />
          <button
            type="button"
            @click="showConfirmPw = !showConfirmPw"
            class="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            :style="{ color: 'var(--text-muted)' }"
          >
            <svg
              v-if="!showConfirmPw"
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
          <p v-if="errors.confirmPw" class="field-error-text">{{ errors.confirmPw }}</p>
        </Transition>
      </div>
      <button
        @click="submitPw"
        :disabled="isLoading"
        class="w-full py-3 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all duration-300 glow-btn"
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
          提交中...
        </span>
        <span v-else>重置密码</span>
      </button>
    </div>

    <!-- Step 4: Success -->
    <div v-else-if="step === 4" key="s4" class="space-y-4 py-3 text-center">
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
        <h3 class="text-lg font-bold" :style="{ color: 'var(--text-primary)' }">密码重置成功</h3>
        <p class="text-xs" :style="{ color: 'var(--text-muted)' }">请使用新密码登录</p>
        <p class="text-xs mt-2" :style="{ color: 'var(--color-primary)' }">
          {{ successCountdown }}秒后自动返回登录...
        </p>
      </div>
      <button
        @click="closeForm"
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
