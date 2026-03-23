export type FormMode = 'login' | 'register' | 'forgot'

export interface LoginForm {
  username: string
  password: string
  remember: boolean
}

export interface SmsForm {
  phone: string
  code: string
}

export interface RegisterForm {
  username: string
  contact: string
  code: string
  password: string
  confirmPassword: string
  agree: boolean
}

export interface ValidationErrors {
  [key: string]: string
}

export interface SocialProvider {
  name: string
  color: string
  path: string
}
