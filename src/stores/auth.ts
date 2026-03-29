import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  login as loginApi,
  logout as logoutApi,
  smsLogin as smsLoginApi,
  otpLogin as otpLoginApi,
  register as registerApi,
  type LoginParams,
  type SmsLoginParams,
  type OtpLoginParams,
  type RegisterParams
} from '@/api/auth'
import type { UserInfo } from '@/types/user'

// UserInfo type is unified in src/types/user.ts

/**
 * 认证状态管理
 *
 * 管理用户 token、用户信息（包含角色和权限）
 * token 存储使用 access_token，与 request.ts 中的 JwtBearerTokenPlugin 统一
 */
export const useAuthStore = defineStore(
  'auth',
  () => {
    // ============================================================================
    // 状态
    // ============================================================================

    /** 认证 token（通过持久化插件自动从 localStorage 还原） */
    const token = ref<string | null>(null)
    // 额外持久化的 refreshToken 也通过插件 PersistedState 管理
    const refreshToken = ref<string | null>(null)

    /** 用户信息 */
    const userInfo = ref<UserInfo>({
      id: '',
      username: '',
      nickname: '',
      avatar: '',
      email: '',
      roles: [],
      permissions: []
    })

    // ============================================================================
    // 计算属性
    // ============================================================================

    /** 是否已登录 */
    const isLoggedIn = computed(() => !!token.value)

    /** 用户角色列表 */
    const userRoles = computed(() => userInfo.value.roles)

    /** 用户权限码列表 */
    const userPermissions = computed(() => userInfo.value.permissions)

    /**
     * 检查用户是否拥有指定角色
     * @param role 角色名称
     */
    const hasRole = computed(() => {
      return (role: string) => userRoles.value.includes(role)
    })

    /**
     * 检查用户是否拥有指定权限
     * @param permission 权限码
     */
    const hasPermission = computed(() => {
      return (permission: string) => userPermissions.value.includes(permission)
    })

    // ============================================================================
    // 方法
    // ============================================================================

    /** 设置用户信息 */
    function setUserInfo(info: Partial<UserInfo>) {
      userInfo.value = {
        ...userInfo.value,
        ...info
      }
    }

    /**
     * 设置认证令牌（内部方法）
     * 统一管理 token 的设置，确保状态一致性
     */
    function setTokens(accessToken: string, refreshTokenValue: string) {
      token.value = accessToken
      refreshToken.value = refreshTokenValue
    }

    /** 设置用户角色 */
    function setRoles(roles: string[]) {
      userInfo.value.roles = roles
    }

    /** 设置用户权限 */
    function setPermissions(permissions: string[]) {
      userInfo.value.permissions = permissions
    }

    /** 更新用户权限（同时更新角色和权限码） */
    function updateUserPermissions(roles: string[], permissions: string[]) {
      userInfo.value.roles = roles
      userInfo.value.permissions = permissions
    }

    /**
     * 用户名密码登录
     *
     * @param params 登录参数
     * @returns 登录结果
     *
     * @example
     * ```typescript
     * const authStore = useAuthStore()
     * await authStore.login({
     *   username: 'admin',
     *   password: '123456'
     * })
     * ```
     */
    async function login(params: LoginParams) {
      try {
        const result = await loginApi(params)

        // 统一设置 tokens
        setTokens(result.access_token, result.refresh_token)

        // 存储用户信息
        setUserInfo(result.userInfo)

        return result
      } catch (error) {
        console.error('[Auth Store] 登录失败:', error)
        throw error
      }
    }

    /**
     * 短信验证码登录
     *
     * @param params 短信登录参数
     * @returns 登录结果
     *
     * @example
     * ```typescript
     * const authStore = useAuthStore()
     * await authStore.smsLogin({
     *   phone: '13800138000',
     *   code: '123456'
     * })
     * ```
     */
    async function smsLogin(params: SmsLoginParams) {
      try {
        const result = await smsLoginApi(params)

        // 统一设置 tokens
        setTokens(result.access_token, result.refresh_token)

        // 存储用户信息
        setUserInfo(result.userInfo)

        return result
      } catch (error) {
        console.error('[Auth Store] 短信登录失败:', error)
        throw error
      }
    }

    /**
     * OTP 动态口令登录
     *
     * @param params OTP 登录参数
     * @returns 登录结果
     *
     * @example
     * ```typescript
     * const authStore = useAuthStore()
     * await authStore.otpLogin({ code: '123456' })
     * ```
     */
    async function otpLogin(params: OtpLoginParams) {
      try {
        const result = await otpLoginApi(params)

        // 统一设置 tokens
        setTokens(result.access_token, result.refresh_token)

        // 存储用户信息
        setUserInfo(result.userInfo)

        return result
      } catch (error) {
        console.error('[Auth Store] OTP 登录失败:', error)
        throw error
      }
    }

    /**
     * 用户注册
     *
     * 注意：注册成功后不会自动登录，需要引导用户去登录页
     *
     * @param params 注册参数
     * @returns 注册结果
     *
     * @example
     * ```typescript
     * const authStore = useAuthStore()
     * await authStore.register({
     *   username: 'newuser',
     *   contact: '13800138000',
     *   code: '123456',
     *   password: 'password123'
     * })
     * // 注册成功后跳转到登录页
     * router.push('/login')
     * ```
     */
    async function register(params: RegisterParams) {
      try {
        const result = await registerApi(params)
        // 注册成功后不设置 token，引导用户去登录
        return result
      } catch (error) {
        console.error('[Auth Store] 注册失败:', error)
        throw error
      }
    }

    /**
     * 登出
     */
    async function logout() {
      try {
        // 调用登出 API
        await logoutApi()
      } catch (error) {
        console.error('[Auth Store] 登出 API 调用失败:', error)
      } finally {
        // 无论 API 是否成功，都清理本地状态
        resetAuth()
      }
    }

    /**
     * 重置认证状态
     */
    function resetAuth() {
      token.value = null
      refreshToken.value = null
      userInfo.value = {
        id: '',
        username: '',
        nickname: '',
        avatar: '',
        email: '',
        roles: [],
        permissions: []
      }
      // 不再手动清理单独的 access_token/refresh_token，交给持久化插件与 auth 结构自行管理
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    }

    return {
      // 状态
      token,
      refreshToken,
      userInfo,

      // 计算属性
      isLoggedIn,
      userRoles,
      userPermissions,
      hasRole,
      hasPermission,

      // 方法
      setUserInfo,
      setTokens,
      setRoles,
      setPermissions,
      updateUserPermissions,
      login,
      smsLogin,
      otpLogin,
      register,
      logout,
      resetAuth
    }
  },
  {
    persist: {
      key: 'auth',
      storage: localStorage,
      pick: ['token', 'refreshToken']
    }
  }
)
