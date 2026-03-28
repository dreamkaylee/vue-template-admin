import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, logout as logoutApi, type LoginParams } from '@/api/auth'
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

    // 注：Token 的持久化交给 pinia-plugin-persistedstate 处理，移除手动 localStorage 写入

    /** 设置用户信息 */
    function setUserInfo(info: Partial<UserInfo>) {
      userInfo.value = {
        ...userInfo.value,
        ...info
      }
    }

    // Token 设置方法已移除，持久化通过 pinia-plugin-persistedstate 自动处理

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

        // Persist tokens via Pinia插件持久化
        token.value = result.access_token
        refreshToken.value = result.refresh_token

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
      setRoles,
      setPermissions,
      updateUserPermissions,
      login,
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
