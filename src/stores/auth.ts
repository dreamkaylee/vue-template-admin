import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, logout as logoutApi, type LoginParams } from '@/api/auth'

/**
 * 用户信息接口
 */
export interface UserInfo {
  /** 用户ID */
  id: string
  /** 用户名 */
  username: string
  /** 昵称 */
  nickname: string
  /** 头像 */
  avatar: string
  /** 邮箱 */
  email: string
  /** 角色列表 */
  roles: string[]
  /** 权限码列表 */
  permissions: string[]
}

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

    /** 认证 token（与 request.ts 统一使用 access_token） */
    const token = ref<string | null>(localStorage.getItem('access_token'))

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

    /**
     * 设置 token
     * @param newToken 新的 access_token
     */
    function setToken(newToken: string) {
      token.value = newToken
      localStorage.setItem('access_token', newToken)
    }

    /**
     * 设置 refresh token
     * @param refreshToken 刷新令牌
     */
    function setRefreshToken(refreshToken: string) {
      localStorage.setItem('refresh_token', refreshToken)
    }

    /**
     * 设置用户信息
     * @param info 用户信息
     */
    function setUserInfo(info: Partial<UserInfo>) {
      userInfo.value = {
        ...userInfo.value,
        ...info
      }
    }

    /**
     * 设置用户角色
     * @param roles 角色列表
     */
    function setRoles(roles: string[]) {
      userInfo.value.roles = roles
    }

    /**
     * 设置用户权限
     * @param permissions 权限码列表
     */
    function setPermissions(permissions: string[]) {
      userInfo.value.permissions = permissions
    }

    /**
     * 更新用户权限（同时更新角色和权限码）
     * @param roles 角色列表
     * @param permissions 权限码列表
     */
    function updateUserPermissions(roles: string[], permissions: string[]) {
      userInfo.value.roles = roles
      userInfo.value.permissions = permissions
    }

    /**
     * 登录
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

        // 存储 tokens
        setToken(result.access_token)
        setRefreshToken(result.refresh_token)

        // 存储用户信息
        setUserInfo(result.userInfo)

        return result
      } catch (error) {
        console.error('[Auth Store] 登录失败:', error)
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
      userInfo.value = {
        id: '',
        username: '',
        nickname: '',
        avatar: '',
        email: '',
        roles: [],
        permissions: []
      }
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    }

    return {
      // 状态
      token,
      userInfo,

      // 计算属性
      isLoggedIn,
      userRoles,
      userPermissions,
      hasRole,
      hasPermission,

      // 方法
      setToken,
      setRefreshToken,
      setUserInfo,
      setRoles,
      setPermissions,
      updateUserPermissions,
      login,
      logout,
      resetAuth
    }
  },
  {
    persist: false
  }
)
