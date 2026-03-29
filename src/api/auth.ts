/**
 * 认证 API 模块
 *
 * 处理登录、登出、token 刷新等认证相关接口
 *
 * @module api/auth
 */

import type { UserInfo } from '@/types/user'
import { request } from './request'

/**
 * 登录请求参数
 */
export interface LoginParams {
  /** 用户名 */
  username: string
  /** 密码 */
  password: string
  /** 记住我 */
  rememberMe?: boolean
}

/**
 * 短信登录请求参数
 */
export interface SmsLoginParams {
  /** 手机号 */
  phone: string
  /** 短信验证码 */
  code: string
}

/**
 * OTP 登录请求参数
 */
export interface OtpLoginParams {
  /** OTP 验证码 */
  code: string
}

/**
 * 注册请求参数
 */
export interface RegisterParams {
  /** 用户名 */
  username: string
  /** 联系方式（手机/邮箱） */
  contact: string
  /** 验证码 */
  code: string
  /** 密码 */
  password: string
}

// UserInfo type is unified in src/types/user.ts

/**
 * 登录响应数据
 */
export interface LoginResult {
  /** 访问令牌 */
  access_token: string
  /** 刷新令牌 */
  refresh_token: string
  /** 过期时间（秒） */
  expires_in: number
  /** 用户信息 */
  userInfo: UserInfo
}

/**
 * 发送短信验证码响应
 */
export interface SendSmsResult {
  /** 是否成功 */
  success: boolean
  /** 提示消息 */
  message: string
  /** 验证码（仅开发环境返回） */
  code?: string
}

/**
 * 用户名密码登录
 *
 * @param params 登录参数
 * @returns 登录结果（包含 token 和用户信息）
 *
 * @example
 * ```typescript
 * import { login } from '@/api/auth'
 *
 * const result = await login({
 *   username: 'admin',
 *   password: '123456'
 * })
 * console.log(result.access_token)
 * ```
 */
export async function login(params: LoginParams): Promise<LoginResult> {
  // 使用真实 API 路径
  // return await request.post<LoginResult>('/auth/login', params)
  return await request.post<LoginResult>('/mock/login.json', params)
}

/**
 * 短信验证码登录
 *
 * @param params 短信登录参数
 * @returns 登录结果（包含 token 和用户信息）
 *
 * @example
 * ```typescript
 * import { smsLogin } from '@/api/auth'
 *
 * const result = await smsLogin({
 *   phone: '13800138000',
 *   code: '123456'
 * })
 * ```
 */
export async function smsLogin(params: SmsLoginParams): Promise<LoginResult> {
  // 使用真实 API 路径
  // return await request.post<LoginResult>('/auth/sms-login', params)
  return await request.post<LoginResult>('/mock/sms-login.json', params)
}

/**
 * OTP 动态口令登录
 *
 * @param params OTP 登录参数
 * @returns 登录结果（包含 token 和用户信息）
 *
 * @example
 * ```typescript
 * import { otpLogin } from '@/api/auth'
 *
 * const result = await otpLogin({ code: '123456' })
 * ```
 */
export async function otpLogin(params: OtpLoginParams): Promise<LoginResult> {
  // 使用真实 API 路径
  // return await request.post<LoginResult>('/auth/otp-login', params)
  return await request.post<LoginResult>('/mock/otp-login.json', params)
}

/**
 * 发送短信验证码
 *
 * @param phone 手机号
 * @returns 发送结果
 *
 * @example
 * ```typescript
 * import { sendSmsCode } from '@/api/auth'
 *
 * const result = await sendSmsCode('13800138000')
 * if (result.success) {
 *   console.log('验证码已发送')
 *   // 开发环境可直接获取验证码
 *   console.log('验证码:', result.code)
 * }
 * ```
 */
export async function sendSmsCode(phone: string): Promise<SendSmsResult> {
  // 使用 mock 数据，生产环境替换为真实 API
  return await request.post<SendSmsResult>('/mock/sms-code.json', { phone })
}

/**
 * 用户注册
 *
 * 注意：注册成功后应跳转到登录页，不应自动登录
 *
 * @param params 注册参数
 * @returns 注册结果（仅包含成功状态和提示消息）
 *
 * @example
 * ```typescript
 * import { register } from '@/api/auth'
 *
 * await register({
 *   username: 'newuser',
 *   contact: '13800138000',
 *   code: '123456',
 *   password: 'password123'
 * })
 * // 注册成功后跳转到登录页
 * ```
 */
export async function register(params: RegisterParams): Promise<{ success: boolean; message: string }> {
  // 使用 mock 数据，生产环境替换为真实 API
  // 注意：注册接口不应返回 token，仅返回成功/失败状态
  return await request.post<{ success: boolean; message: string }>('/mock/register.json', params)
}

/**
 * 登出
 *
 * @example
 * ```typescript
 * import { logout } from '@/api/auth'
 * await logout()
 * ```
 */
export async function logout(): Promise<void> {
  // 使用 mock 数据，生产环境替换为真实 API
  // 当前 mock 环境直接返回成功
  return Promise.resolve()
}

/**
 * 刷新 token
 *
 * @param refreshToken 刷新令牌
 * @returns 新的访问令牌
 */
export async function refreshToken(refreshToken: string): Promise<{ access_token: string }> {
  // 使用 mock 数据，生产环境替换为真实 API
  return await request.post<{ access_token: string }>('/mock/refresh-token.json', {
    refresh_token: refreshToken
  })
}

/**
 * 获取当前用户信息
 *
 * @returns 用户信息
 */
export async function getCurrentUser(): Promise<UserInfo> {
  // 使用 mock 数据，生产环境替换为真实 API
  const result = await request.get<LoginResult>('/mock/userinfo.json')
  return result.userInfo
}
