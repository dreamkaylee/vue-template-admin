<script setup lang="ts">
  import { useFormValidation } from '@/composables/useFormValidation'
  import { useSettingsStore } from '@/stores/settings'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import type { FormMode, LoginForm, RegisterForm, SmsForm, SocialProvider } from '@/types/login'

  import ForgotPasswordForm from './components/ForgotPasswordForm.vue'
  import OtpLoginForm from './components/OtpLoginForm.vue'
  import ParticleField from './components/ParticleField.vue'
  import PasswordLoginForm from './components/PasswordLoginForm.vue'
  import QrCodeLogin from './components/QrCodeLogin.vue'
  import RegisterFormComponent from './components/RegisterForm.vue'
  import SmsLoginForm from './components/SmsLoginForm.vue'

  const router = useRouter()
  const settingsStore = useSettingsStore()

  const SIMULATED_DELAY = 1500
  const SUCCESS_DISPLAY_DURATION = 2000

  const formMode = ref<FormMode>('login')
  const loginMethod = ref<'password' | 'sms' | 'qrcode' | 'otp'>('password')
  const isLoading = ref(false)
  const isSuccess = ref(false)

  const {
    errors,
    clearErrors,
    validateLoginForm,
    validateSmsForm,
    validateRegisterStep1,
    validateRegisterForm,
    validateOtpCode,
    validatePhone,
    validateContact
  } = useFormValidation()
  const otpRef = ref<InstanceType<typeof OtpLoginForm> | null>(null)

  const registerRef = ref<InstanceType<typeof RegisterFormComponent> | null>(null)

  const isLogin = computed(() => formMode.value === 'login')

  watch(loginMethod, () => {
    clearErrors()
    otpRef.value?.resetOtp()
    isLoading.value = false
    isSuccess.value = false
  })

  function switchMode(m: FormMode): void {
    formMode.value = m
    clearErrors()
    isLoading.value = false
    isSuccess.value = false
    if (m === 'login') {
      loginMethod.value = 'password'
      otpRef.value?.resetOtp()
    }
  }

  function openForgot(): void {
    formMode.value = 'forgot'
  }

  function closeForgot(): void {
    switchMode('login')
  }

  function handleClearError(field: string): void {
    delete errors[field]
  }

  function onLoginSuccess(): void {
    localStorage.setItem('token', 'simulated-token')
    router.push('/')
  }

  async function handleLoginSubmit(form: LoginForm): Promise<void> {
    if (!validateLoginForm(form)) return
    isLoading.value = true
    try {
      await new Promise((r) => setTimeout(r, SIMULATED_DELAY))
      isLoading.value = false
      isSuccess.value = true
      setTimeout(() => {
        isSuccess.value = false
        onLoginSuccess()
      }, SUCCESS_DISPLAY_DURATION)
    } catch {
      isLoading.value = false
    }
  }

  async function handleSmsSubmit(form: SmsForm): Promise<void> {
    if (!validateSmsForm(form)) return
    isLoading.value = true
    try {
      await new Promise((r) => setTimeout(r, SIMULATED_DELAY))
      isLoading.value = false
      isSuccess.value = true
      setTimeout(() => {
        isSuccess.value = false
        onLoginSuccess()
      }, SUCCESS_DISPLAY_DURATION)
    } catch {
      isLoading.value = false
    }
  }

  async function handleOtpSubmit(_code: string[]): Promise<void> {
    if (!validateOtpCode(_code)) return
    isLoading.value = true
    try {
      await new Promise((r) => setTimeout(r, SIMULATED_DELAY))
      isLoading.value = false
      isSuccess.value = true
      setTimeout(() => {
        isSuccess.value = false
        onLoginSuccess()
      }, SUCCESS_DISPLAY_DURATION)
    } catch {
      isLoading.value = false
    }
  }

  async function handleRegisterSubmit(form: RegisterForm): Promise<void> {
    const step = registerRef.value?.step
    if (step === 1) {
      if (!validateRegisterStep1(form)) return
      registerRef.value?.advanceStep()
      return
    }
    if (!validateRegisterForm(form)) return
    isLoading.value = true
    try {
      await new Promise((r) => setTimeout(r, SIMULATED_DELAY))
      isLoading.value = false
      registerRef.value?.onSuccess()
    } catch {
      isLoading.value = false
    }
  }

  const socials: SocialProvider[] = [
    {
      name: 'Google',
      color: '#4285F4',
      path: 'M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.345-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z'
    },
    {
      name: '微信',
      color: '#07C160',
      path: 'M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05a6.127 6.127 0 01-.255-1.752c0-3.74 3.568-6.768 7.972-6.768.279 0 .551.016.822.042C17.136 4.947 13.27 2.188 8.691 2.188zm-2.97 4.408c.58 0 1.049.47 1.049 1.049 0 .58-.47 1.049-1.049 1.049-.58 0-1.049-.47-1.049-1.049 0-.58.47-1.049 1.049-1.049zm5.97 0c.58 0 1.049.47 1.049 1.049 0 .58-.47 1.049-1.049 1.049-.58 0-1.049-.47-1.049-1.049 0-.58.47-1.049 1.049-1.049zM16.236 9.29c-3.914 0-7.088 2.653-7.088 5.926 0 3.273 3.174 5.926 7.088 5.926a8.6 8.6 0 002.363-.337.715.715 0 01.585.08l1.567.916a.27.27 0 00.138.045c.133 0 .24-.108.24-.243 0-.06-.024-.118-.04-.176l-.322-1.22a.489.489 0 01.177-.55C22.322 18.576 23.316 16.92 23.316 15.217c0-3.274-3.174-5.927-7.08-5.927zm-2.52 3.192c.44 0 .796.358.796.797 0 .439-.357.796-.797.796-.439 0-.796-.357-.796-.796 0-.44.357-.797.796-.797zm5.028 0c.439 0 .796.358.796.797 0 .439-.357.796-.796.796-.44 0-.797-.357-.797-.796 0-.44.357-.797.797-.797z'
    },
    {
      name: 'GitHub',
      color: '#333',
      path: 'M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z'
    },
    {
      name: 'Apple',
      color: '#000',
      path: 'M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z'
    },
    {
      name: 'QQ',
      color: '#12B7F5',
      path: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.6 7.2c-.2 0-.4.1-.4.3 0 .3.2.5.4.6.3.1.6.3.6.7 0 .5-.5.8-1 .8s-1-.3-1-.8c0-.1.1-.2.2-.2s.2.1.2.2c0 .2.2.4.4.4.3 0 .4-.2.4-.4 0-.2-.2-.3-.5-.4-.4-.1-.7-.3-.7-.7 0-.4.4-.7.8-.7zm-7.2 0c-.2 0-.4.1-.4.3 0 .3.2.5.4.6.3.1.6.3.6.7 0 .5-.5.8-1 .8s-1-.3-1-.8c0-.1.1-.2.2-.2s.2.1.2.2c0 .2.2.4.4.4.3 0 .4-.2.4-.4 0-.2-.2-.3-.5-.4-.4-.1-.7-.3-.7-.7 0-.4.4-.7.8-.7zm3.6 2.5c-1.5 0-2.7.8-2.7 1.8 0 .7.6 1.3 1.4 1.6-.1.2-.3.5-.3.8 0 1 .9 1.8 2 1.8s2-.8 2-1.8c0-.3-.1-.6-.3-.8.8-.3 1.4-.9 1.4-1.6 0-1-1.2-1.8-2.7-1.8h-.8z'
    }
  ]
</script>

<template>
  <div
    class="min-h-screen relative overflow-hidden transition-colors duration-500"
    :style="{ background: 'var(--bg-primary)' }"
  >
    <!-- Animated background -->
    <div class="absolute inset-0 grid-bg opacity-30"></div>
    <ParticleField />

    <!-- Floating orbs -->
    <div
      class="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl opacity-20 animate-float"
      :style="{ background: 'var(--color-primary)' }"
    ></div>
    <div
      class="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl opacity-15 animate-float"
      :style="{ background: 'var(--color-accent)', animationDelay: '-3s' }"
    ></div>
    <div
      class="absolute top-1/2 left-1/3 w-48 h-48 rounded-full blur-2xl opacity-10 animate-float"
      :style="{ background: 'var(--color-primary-light)', animationDelay: '-1.5s' }"
    ></div>

    <!-- Theme toggle -->
    <button
      @click="settingsStore.toggleTheme()"
      class="fixed top-6 right-6 z-50 w-12 h-12 rounded-xl glass flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-lg group"
      :title="settingsStore.theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'"
    >
      <svg
        v-if="settingsStore.theme === 'dark'"
        class="w-5 h-5 transition-transform duration-300 group-hover:rotate-90"
        :style="{ color: 'var(--color-warning)' }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
      </svg>
      <svg
        v-else
        class="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12"
        :style="{ color: 'var(--color-primary)' }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>

    <!-- Main content -->
    <div class="relative z-10 h-screen flex items-center justify-center px-4 overflow-hidden">
      <div class="w-full max-w-md animate-slide-up">
        <!-- Logo -->
        <div class="text-center mb-4">
          <div
            class="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3 animate-pulse-glow"
            :style="{
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))'
            }"
          >
            <svg
              class="w-6 h-6 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 class="text-xl font-bold tracking-tight" :style="{ color: 'var(--text-primary)' }">
            Welcome to NexAuth
          </h1>
          <p class="text-sm mt-1" :style="{ color: 'var(--text-muted)' }">
            {{ formMode === 'forgot' ? '重置您的密码' : isLogin ? '登录以继续' : '创建您的账号' }}
          </p>
        </div>

        <!-- Login / Register Toggle -->
        <div
          v-if="formMode !== 'forgot'"
          class="flex gap-1 p-1 rounded-xl mb-3"
          :style="{ background: 'var(--bg-input)' }"
        >
          <button
            @click="switchMode('login')"
            class="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer"
            :style="
              isLogin
                ? {
                    background: 'var(--bg-card)',
                    color: 'var(--color-primary)',
                    boxShadow: '0 2px 12px var(--shadow-color)'
                  }
                : { color: 'var(--text-muted)' }
            "
          >
            登 录
          </button>
          <button
            @click="switchMode('register')"
            class="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer"
            :style="
              !isLogin
                ? {
                    background: 'var(--bg-card)',
                    color: 'var(--color-primary)',
                    boxShadow: '0 2px 12px var(--shadow-color)'
                  }
                : { color: 'var(--text-muted)' }
            "
          >
            注 册
          </button>
        </div>

        <!-- Card -->
        <div class="rounded-2xl p-5 glass" style="box-shadow: 0 20px 60px var(--shadow-color)">
          <!-- LOGIN MODE -->
          <template v-if="isLogin">
            <!-- Login Method Tabs -->
            <div class="flex items-center gap-4 mb-4">
              <button
                @click="loginMethod = 'password'"
                class="relative pb-2 text-sm font-medium transition-colors duration-200 cursor-pointer"
                :class="loginMethod === 'password' ? 'tab-active' : ''"
                :style="{
                  color: loginMethod === 'password' ? 'var(--color-primary)' : 'var(--text-muted)'
                }"
              >
                密码登录
              </button>
              <button
                @click="loginMethod = 'sms'"
                class="relative pb-2 text-sm font-medium transition-colors duration-200 cursor-pointer"
                :class="loginMethod === 'sms' ? 'tab-active' : ''"
                :style="{
                  color: loginMethod === 'sms' ? 'var(--color-primary)' : 'var(--text-muted)'
                }"
              >
                短信登录
              </button>
              <div class="flex-1"></div>
              <button
                @click="loginMethod = 'qrcode'"
                class="p-1.5 rounded-lg transition-all duration-200 cursor-pointer"
                :title="'扫码登录'"
                :style="{
                  color: loginMethod === 'qrcode' ? 'var(--color-primary)' : 'var(--text-muted)',
                  background: loginMethod === 'qrcode' ? 'var(--shadow-color)' : 'transparent'
                }"
              >
                <svg
                  class="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="3" height="3" />
                  <line x1="21" y1="14" x2="21" y2="17" />
                  <line x1="17" y1="21" x2="21" y2="21" />
                </svg>
              </button>
              <button
                @click="loginMethod = 'otp'"
                class="p-1.5 rounded-lg transition-all duration-200 cursor-pointer"
                :title="'动态口令'"
                :style="{
                  color: loginMethod === 'otp' ? 'var(--color-primary)' : 'var(--text-muted)',
                  background: loginMethod === 'otp' ? 'var(--shadow-color)' : 'transparent'
                }"
              >
                <svg
                  class="w-5 h-5"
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
              </button>
            </div>

            <Transition name="method" mode="out-in">
              <PasswordLoginForm
                v-if="loginMethod === 'password'"
                key="pw"
                :errors="errors"
                :is-loading="isLoading"
                :is-success="isSuccess"
                @submit="handleLoginSubmit"
                @open-forgot="openForgot"
                @clear-error="handleClearError"
              />
              <SmsLoginForm
                v-else-if="loginMethod === 'sms'"
                key="sms"
                :errors="errors"
                :is-loading="isLoading"
                :is-success="isSuccess"
                :validate-phone="validatePhone"
                @submit="handleSmsSubmit"
                @clear-error="handleClearError"
              />
              <QrCodeLogin v-else-if="loginMethod === 'qrcode'" key="qr" />
              <OtpLoginForm
                ref="otpRef"
                v-else-if="loginMethod === 'otp'"
                key="otp"
                :is-loading="isLoading"
                :is-success="isSuccess"
                @submit="handleOtpSubmit"
              />
            </Transition>

            <!-- Divider -->
            <div class="flex items-center gap-3 my-3">
              <div class="flex-1 h-px" :style="{ background: 'var(--border-color)' }"></div>
              <span class="text-xs" :style="{ color: 'var(--text-muted)' }">其他方式登录</span>
              <div class="flex-1 h-px" :style="{ background: 'var(--border-color)' }"></div>
            </div>

            <!-- Social Icons -->
            <div class="flex justify-center gap-3">
              <button
                v-for="s in socials"
                :key="s.name"
                class="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:-translate-y-0.5"
                :style="{
                  background: 'var(--bg-input)',
                  border: '1.5px solid var(--border-color)'
                }"
              >
                <svg
                  class="w-4 h-4"
                  :style="{ color: s.color }"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path :d="s.path" />
                </svg>
              </button>
            </div>
          </template>

          <!-- FORGOT PASSWORD MODE -->
          <ForgotPasswordForm v-else-if="formMode === 'forgot'" @close="closeForgot" />

          <!-- REGISTER MODE -->
          <template v-else-if="formMode === 'register'">
            <RegisterFormComponent
              ref="registerRef"
              :errors="errors"
              :is-loading="isLoading"
              :validate-contact="validateContact"
              @submit="handleRegisterSubmit"
              @clear-error="handleClearError"
              @switch-mode="switchMode('login')"
            />
          </template>
        </div>

        <!-- Bottom link -->
        <p
          v-if="formMode !== 'forgot'"
          class="text-center text-xs mt-3"
          :style="{ color: 'var(--text-muted)' }"
        >
          <template v-if="isLogin">
            还没有账号？
            <button
              @click="switchMode('register')"
              class="font-semibold cursor-pointer hover:underline"
              :style="{ color: 'var(--color-primary)' }"
            >
              立即注册
            </button>
          </template>
          <template v-else>
            已有账号？
            <button
              @click="switchMode('login')"
              class="font-semibold cursor-pointer hover:underline"
              :style="{ color: 'var(--color-primary)' }"
            >
              返回登录
            </button>
          </template>
        </p>
      </div>
    </div>

    <!-- Bottom decoration -->
    <div
      class="fixed bottom-0 left-0 right-0 h-px"
      :style="{
        background:
          'linear-gradient(90deg, transparent, var(--color-primary), var(--color-accent), transparent)'
      }"
    ></div>
  </div>
</template>

<style scoped>
  .method-enter-active {
    transition: all 0.3s ease-out;
  }
  .method-leave-active {
    transition: all 0.15s ease-in;
  }
  .method-enter-from {
    opacity: 0;
    transform: translateY(10px);
  }
  .method-leave-to {
    opacity: 0;
    transform: translateY(-10px);
  }
  .error-enter-active {
    transition: all 0.2s ease-out;
  }
  .error-leave-active {
    transition: all 0.15s ease-in;
  }
  .error-enter-from {
    opacity: 0;
    transform: translateY(-5px);
  }
  .error-leave-to {
    opacity: 0;
  }
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.15s ease;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>
