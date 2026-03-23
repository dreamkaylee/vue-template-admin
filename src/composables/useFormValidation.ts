import type { LoginForm, RegisterForm, SmsForm, ValidationErrors } from '@/types/login'
import { computed, reactive } from 'vue'

export function useFormValidation() {
  const errors = reactive<ValidationErrors>({})

  function clearErrors(): void {
    Object.keys(errors).forEach((key) => {
      delete errors[key]
    })
  }

  function setError(field: string, message: string): void {
    errors[field] = message
  }

  function validateUsername(username: string): boolean {
    if (!username.trim()) {
      setError('username', '请输入用户名')
      return false
    }
    if (username.length < 3) {
      setError('username', '用户名至少3个字符')
      return false
    }
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) {
      setError('username', '用户名只能包含字母、数字、下划线和中文')
      return false
    }
    return true
  }

  function validatePassword(password: string): boolean {
    if (!password) {
      setError('password', '请输入密码')
      return false
    }
    if (password.length < 8) {
      setError('password', '密码至少8个字符')
      return false
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      setError('password', '密码需包含大小写字母和数字')
      return false
    }
    return true
  }

  function validatePhone(phone: string): boolean {
    if (!phone.trim()) {
      setError('phone', '请输入手机号')
      return false
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setError('phone', '请输入有效的手机号')
      return false
    }
    return true
  }

  function validateSmsCode(code: string): boolean {
    if (!code.trim()) {
      setError('code', '请输入验证码')
      return false
    }
    if (!/^\d{6}$/.test(code)) {
      setError('code', '验证码为6位数字')
      return false
    }
    return true
  }

  function validateContact(contact: string): boolean {
    if (!contact.trim()) {
      setError('contact', '请输入手机号或邮箱')
      return false
    }
    const isPhone = /^1[3-9]\d{9}$/.test(contact)
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
    if (!isPhone && !isEmail) {
      setError('contact', '请输入有效的手机号或邮箱')
      return false
    }
    return true
  }

  function validateConfirmPassword(password: string, confirmPassword: string): boolean {
    if (!confirmPassword) {
      setError('confirmPassword', '请确认密码')
      return false
    }
    if (password !== confirmPassword) {
      setError('confirmPassword', '两次密码输入不一致')
      return false
    }
    return true
  }

  function validateLoginForm(form: LoginForm): boolean {
    clearErrors()
    const u = validateUsername(form.username)
    const p = validatePassword(form.password)
    return u && p
  }

  function validateSmsForm(form: SmsForm): boolean {
    clearErrors()
    const p = validatePhone(form.phone)
    const c = validateSmsCode(form.code)
    return p && c
  }

  function validateRegisterStep1(form: RegisterForm): boolean {
    clearErrors()
    const u = validateUsername(form.username)
    const c = validateContact(form.contact)
    const cd = validateSmsCode(form.code)
    return u && c && cd
  }

  function validateRegisterForm(form: RegisterForm): boolean {
    clearErrors()
    const p = validatePassword(form.password)
    const c = validateConfirmPassword(form.password, form.confirmPassword)
    if (!form.agree) {
      setError('agree', '请同意用户协议')
      return false
    }
    return p && c && form.agree
  }

  function validateOtpCode(code: string[]): boolean {
    clearErrors()
    const joined = code.join('')
    if (joined.length !== 6) {
      setError('otp', '请输入完整的6位验证码')
      return false
    }
    return true
  }

  const hasErrors = computed(() => Object.keys(errors).length > 0)

  return {
    errors,
    clearErrors,
    setError,
    hasErrors,
    validateLoginForm,
    validateSmsForm,
    validateRegisterStep1,
    validateRegisterForm,
    validateOtpCode,
    validatePhone,
    validateContact
  }
}
