<script setup lang="ts">
  import { otpLogin, register, smsLogin } from '@/api/auth'
  import { useFormValidation } from '@/composables/useFormValidation'
  import { useAuthStore } from '@/stores/auth'
  import { useSettingsStore } from '@/stores/settings'
  import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import type { FormMode, LoginForm, RegisterForm, SmsForm, SocialProvider } from '@/types/login'

  import ForgotPasswordForm from './components/ForgotPasswordForm.vue'
  import OtpLoginForm from './components/OtpLoginForm.vue'
  import ParticleField from './components/ParticleField.vue'
  import PasswordLoginForm from './components/PasswordLoginForm.vue'
  import QrCodeLogin from './components/QrCodeLogin.vue'
  import RegisterFormComponent from './components/RegisterForm.vue'
  import SmsLoginForm from './components/SmsLoginForm.vue'
  import LoginTransition from './LoginTransition.vue'

  const route = useRoute()
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const authStore = useAuthStore()

  const formMode = ref<FormMode>('login')
  const loginMethod = ref<'password' | 'sms' | 'qrcode' | 'otp'>('password')
  const isLoading = ref(false)
  const isSuccess = ref(false)
  const showTransition = ref(false)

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
  const passwordRef = ref<InstanceType<typeof PasswordLoginForm> | null>(null)
  const smsRef = ref<InstanceType<typeof SmsLoginForm> | null>(null)
  const qrCodeRef = ref<InstanceType<typeof QrCodeLogin> | null>(null)

  const registerRef = ref<InstanceType<typeof RegisterFormComponent> | null>(null)

  const isLogin = computed(() => formMode.value === 'login')

  const formContainerRef = useTemplateRef<HTMLElement>('formContainerRef')
  const passwordFormRef = useTemplateRef<HTMLElement>('passwordFormRef')
  const smsFormRef = useTemplateRef<HTMLElement>('smsFormRef')
  const qrCodeFormRef = useTemplateRef<HTMLElement>('qrCodeFormRef')
  const otpFormRef = useTemplateRef<HTMLElement>('otpFormRef')
  const forgotFormRef = useTemplateRef<HTMLElement>('forgotFormRef')
  const registerFormRef = useTemplateRef<HTMLElement>('registerFormRef')

  const containerHeight = ref('auto')

  function updateContainerHeight() {
    nextTick(() => {
      let targetRef: HTMLElement | null = null
      if (formMode.value === 'login') {
        switch (loginMethod.value) {
          case 'password':
            targetRef = passwordFormRef.value
            break
          case 'sms':
            targetRef = smsFormRef.value
            break
          case 'qrcode':
            targetRef = qrCodeFormRef.value
            break
          case 'otp':
            targetRef = otpFormRef.value
            break
        }
      } else if (formMode.value === 'forgot') {
        targetRef = forgotFormRef.value
      } else if (formMode.value === 'register') {
        targetRef = registerFormRef.value
      }

      if (targetRef) {
        containerHeight.value = `${targetRef.offsetHeight}px`
      }
    })
  }

  function resetAllLoginForms(): void {
    passwordRef.value?.resetForm()
    smsRef.value?.resetForm()
    otpRef.value?.resetOtp()
    qrCodeRef.value?.resetQrCode()
  }

  watch(loginMethod, (newMethod) => {
    clearErrors()
    resetAllLoginForms()
    isLoading.value = false
    isSuccess.value = false
    if (newMethod === 'qrcode') {
      qrCodeRef.value?.initQrCode()
    }
    updateContainerHeight()
  })

  watch(formMode, () => {
    updateContainerHeight()
  })

  onMounted(() => {
    updateContainerHeight()
  })

  function switchMode(m: FormMode): void {
    formMode.value = m
    clearErrors()
    isLoading.value = false
    isSuccess.value = false
    if (m === 'login') {
      loginMethod.value = 'password'
      resetAllLoginForms()
    }
    updateContainerHeight()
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
    showTransition.value = true
  }

  function handleTransitionComplete(): void {
    const redirect = route.query.redirect as string | undefined
    router.push(redirect || '/')
  }

  async function handleLoginSubmit(form: LoginForm): Promise<void> {
    if (!validateLoginForm(form)) return
    isLoading.value = true
    try {
      // 使用真实的登录 API
      await authStore.login({
        username: form.username,
        password: form.password,
        rememberMe: form.remember
      })
      isLoading.value = false
      isSuccess.value = true
      onLoginSuccess()
    } catch (error) {
      console.error('[Login] 登录失败:', error)
      isLoading.value = false
    }
  }

  async function handleSmsSubmit(form: SmsForm): Promise<void> {
    if (!validateSmsForm(form)) return
    isLoading.value = true
    try {
      // 使用真实的短信登录 API
      const result = await smsLogin({
        phone: form.phone,
        code: form.code
      })
      // Persist tokens (via store state)
      authStore.token = result.access_token
      authStore.refreshToken = result.refresh_token
      // 存储用户信息
      authStore.setUserInfo(result.userInfo)
      isLoading.value = false
      isSuccess.value = true
      onLoginSuccess()
    } catch (error) {
      console.error('[Login] 短信登录失败:', error)
      isLoading.value = false
    }
  }

  async function handleOtpSubmit(code: string[]): Promise<void> {
    if (!validateOtpCode(code)) return
    isLoading.value = true
    try {
      // 使用真实的 OTP 登录 API
      const result = await otpLogin({
        code: code.join('')
      })
      // 存储 tokens
      authStore.token = result.access_token
      authStore.refreshToken = result.refresh_token
      // 存储用户信息
      authStore.setUserInfo(result.userInfo)
      isLoading.value = false
      isSuccess.value = true
      onLoginSuccess()
    } catch (error) {
      console.error('[Login] OTP 登录失败:', error)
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
      // 使用真实的注册 API
      const result = await register({
        username: form.username,
        contact: form.contact,
        code: form.code,
        password: form.password
      })
      // Persist tokens
      authStore.token = result.access_token
      authStore.refreshToken = result.refresh_token
      // 存储用户信息
      authStore.setUserInfo(result.userInfo)
      isLoading.value = false
      registerRef.value?.onSuccess()
    } catch (error) {
      console.error('[Login] 注册失败:', error)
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
    style="background: var(--login-bg)"
  >
    <!-- Animated background -->
    <div class="absolute inset-0 login-grid-bg opacity-30"></div>
    <ParticleField />

    <!-- Floating orbs -->
    <div
      class="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl opacity-20 animate-login-float"
      style="background: var(--color-primary)"
    ></div>
    <div
      class="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl opacity-15 animate-login-float"
      :style="{ background: 'var(--color-accent)', animationDelay: '-3s' }"
    ></div>
    <div
      class="absolute top-1/2 left-1/3 w-48 h-48 rounded-full blur-2xl opacity-10 animate-login-float"
      :style="{ background: 'var(--color-primary-light)', animationDelay: '-1.5s' }"
    ></div>

    <!-- Theme toggle -->
    <button
      @click="settingsStore.toggleTheme()"
      class="fixed top-6 right-6 z-50 w-12 h-12 rounded-xl login-glass flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-lg group"
      :title="settingsStore.theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'"
    >
      <svg
        v-if="settingsStore.theme === 'dark'"
        class="w-5 h-5 transition-transform duration-300 group-hover:rotate-90"
        style="color: var(--color-warning)"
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
        style="color: var(--color-primary)"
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
      <div class="w-full max-w-md animate-login-slide-up">
        <!-- Logo -->
        <div class="text-center mb-5">
          <div
            class="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3 animate-login-pulse-glow"
            style="background: linear-gradient(135deg, var(--color-primary), var(--color-accent))"
          >
            <svg
              class="w-7 h-7 text-white"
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
          <h1 class="text-xl font-bold tracking-tight" style="color: var(--login-text)">
            Welcome to NexAuth
          </h1>
          <p class="text-sm mt-1.5" style="color: var(--login-text-muted)">
            {{ formMode === 'forgot' ? '重置您的密码' : isLogin ? '登录以继续' : '创建您的账号' }}
          </p>
        </div>

        <!-- Login / Register Toggle -->
        <div v-if="formMode !== 'forgot'" class="login-tabs mb-4">
          <button
            @click="switchMode('login')"
            class="login-tabs__btn"
            :class="{ 'login-tabs__btn--active': isLogin }"
          >
            登 录
          </button>
          <button
            @click="switchMode('register')"
            class="login-tabs__btn"
            :class="{ 'login-tabs__btn--active': !isLogin }"
          >
            注 册
          </button>
        </div>

        <!-- Card -->
        <div
          class="login-glass rounded-2xl p-6"
          style="box-shadow: 0 20px 60px color-mix(in srgb, var(--color-primary) 15%, transparent)"
        >
          <!-- LOGIN MODE -->
          <template v-if="isLogin">
            <!-- Login Method Tabs -->
            <div class="login-methods mb-5">
              <button
                @click="loginMethod = 'password'"
                class="login-methods__tab"
                :class="{ 'login-methods__tab--active': loginMethod === 'password' }"
              >
                密码登录
              </button>
              <span class="login-methods__divider"></span>
              <button
                @click="loginMethod = 'sms'"
                class="login-methods__tab"
                :class="{ 'login-methods__tab--active': loginMethod === 'sms' }"
              >
                短信登录
              </button>
              <div class="flex-1"></div>
              <button
                @click="loginMethod = 'qrcode'"
                class="login-methods__icon-btn"
                :class="{ 'login-methods__icon-btn--active': loginMethod === 'qrcode' }"
                title="扫码登录"
              >
                <svg
                  class="w-[18px] h-[18px]"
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
                class="login-methods__icon-btn"
                :class="{ 'login-methods__icon-btn--active': loginMethod === 'otp' }"
                title="动态口令"
              >
                <svg
                  class="w-[18px] h-[18px]"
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

            <div
              ref="formContainerRef"
              class="login-form-container"
              :style="{ height: containerHeight }"
            >
              <div ref="passwordFormRef" v-show="loginMethod === 'password'">
                <PasswordLoginForm
                  ref="passwordRef"
                  :errors="errors"
                  :is-loading="isLoading"
                  :is-success="isSuccess"
                  @submit="handleLoginSubmit"
                  @open-forgot="openForgot"
                  @clear-error="handleClearError"
                />
              </div>
              <div ref="smsFormRef" v-show="loginMethod === 'sms'">
                <SmsLoginForm
                  ref="smsRef"
                  :errors="errors"
                  :is-loading="isLoading"
                  :is-success="isSuccess"
                  :validate-phone="validatePhone"
                  @submit="handleSmsSubmit"
                  @clear-error="handleClearError"
                />
              </div>
              <div ref="qrCodeFormRef" v-show="loginMethod === 'qrcode'">
                <QrCodeLogin ref="qrCodeRef" />
              </div>
              <div ref="otpFormRef" v-show="loginMethod === 'otp'">
                <OtpLoginForm
                  ref="otpRef"
                  :is-loading="isLoading"
                  :is-success="isSuccess"
                  @submit="handleOtpSubmit"
                />
              </div>
            </div>

            <!-- Divider -->
            <div class="login-divider">
              <div class="login-divider__line"></div>
              <span class="login-divider__text">其他方式登录</span>
              <div class="login-divider__line"></div>
            </div>

            <!-- Social Icons -->
            <div class="login-socials">
              <button v-for="s in socials" :key="s.name" class="login-social-btn">
                <svg :style="{ color: s.color }" viewBox="0 0 24 24" fill="currentColor">
                  <path :d="s.path" />
                </svg>
              </button>
            </div>
          </template>

          <!-- FORGOT PASSWORD MODE -->
          <div v-if="formMode === 'forgot'" ref="forgotFormRef">
            <ForgotPasswordForm @close="closeForgot" />
          </div>

          <!-- REGISTER MODE -->
          <div v-if="formMode === 'register'" ref="registerFormRef">
            <RegisterFormComponent
              ref="registerRef"
              :errors="errors"
              :is-loading="isLoading"
              :validate-contact="validateContact"
              @submit="handleRegisterSubmit"
              @clear-error="handleClearError"
              @switch-mode="switchMode('login')"
            />
          </div>
        </div>

        <!-- Bottom link -->
        <p
          v-if="formMode !== 'forgot'"
          class="text-center text-xs mt-4"
          style="color: var(--login-text-muted)"
        >
          <template v-if="isLogin">
            还没有账号？
            <button
              @click="switchMode('register')"
              class="font-semibold cursor-pointer hover:underline"
              style="color: var(--color-primary)"
            >
              立即注册
            </button>
          </template>
          <template v-else>
            已有账号？
            <button
              @click="switchMode('login')"
              class="font-semibold cursor-pointer hover:underline"
              style="color: var(--color-primary)"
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
      style="
        background: linear-gradient(
          90deg,
          transparent,
          var(--color-primary),
          var(--color-accent),
          transparent
        );
      "
    ></div>

    <!-- Login success transition -->
    <LoginTransition v-if="showTransition" @navigate="handleTransitionComplete" />
  </div>
</template>

<style scoped>
  .login-form-container {
    position: relative;
    overflow: hidden;
    transition: height 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .login-form-container > div {
    opacity: 1;
    transition: opacity 0.25s ease-out;
  }

  .login-form-container > div[style*='display: none'] {
    opacity: 0;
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
