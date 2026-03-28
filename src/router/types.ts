/**
 * 路由相关类型定义
 *
 * 严格遵循 BackendMenuItem、RoleConfig、PermissionConfig 接口规范
 *
 * @module router/types
 */

import type { RouteRecordRaw, RouteLocationNormalized } from 'vue-router'

// ============================================================================
// 核心接口定义（必须严格使用，不得擅自修改）
// ============================================================================

/**
 * 角色配置接口
 *
 * @example
 * ```typescript
 * // and 模式：必须同时具备 admin 和 manager 角色
 * { value: ['admin', 'manager'], mode: 'and' }
 *
 * // or 模式：具备 admin 或 manager 角色其一即可
 * { value: ['admin', 'manager'], mode: 'or' }
 * ```
 */
export interface RoleConfig {
  /** 角色列表 */
  value: string[]
  /** 匹配模式：'and' 需全部满足，'or' 满足其一即可。默认为 'and' */
  mode?: 'and' | 'or'
}

/**
 * 权限配置接口
 *
 * @example
 * ```typescript
 * // 例1：具有 user-add 权限 或 admin 角色其一即可通过
 * { value: ['user-add'], orRole: ['admin'] }
 *
 * // 例2：具有 admin、manager、staff 任一角色即可（无权限码校验）
 * { orRole: ['admin', 'manager', 'staff'] }
 *
 * // 例3：必须同时具备 view 和 edit 权限
 * { value: ['view', 'edit'], mode: 'and' }
 * ```
 */
export interface PermissionConfig {
  /** 权限码列表 */
  value: string[]
  /** 匹配模式：'and' 需全部满足，'or' 满足其一即可。默认为 'and' */
  mode?: 'and' | 'or'
  /** 或者满足的角色列表（任一角色即可通过） */
  orRole?: string[]
}

/**
 * 后端菜单数据结构
 *
 * 从 API 接口获取的原始菜单/路由数据格式
 */
export interface BackendMenuItem {
  /** 唯一标识 */
  id: string | number
  /** 路由路径 */
  path: string
  /** 路由名称（可选，用于路由跳转和缓存控制） */
  name?: string
  /** 组件路径（相对于 views 目录，如 'dashboard/index'） */
  component?: string
  /** 重定向路径 */
  redirect?: string
  /** 路由元信息 */
  meta?: {
    /** 页面标题 */
    title?: string
    /** 图标名称 */
    icon?: string
    /** 是否在菜单中隐藏 */
    hidden?: boolean
    /** 是否固定在标签页 */
    affix?: boolean
    /** 是否禁用缓存 */
    noCache?: boolean
    /** 角色配置 */
    role?: RoleConfig
    /** 权限配置 */
    permission?: PermissionConfig
  }
  /** 子路由 */
  children?: BackendMenuItem[]
}

// ============================================================================
// 扩展类型定义
// ============================================================================

/**
 * 用户权限状态接口
 */
export interface UserPermissionState {
  /** 用户角色列表 */
  roles: string[]
  /** 用户权限码列表 */
  permissions: string[]
}

/**
 * 路由状态管理接口
 */
export interface RouteState {
  /** 动态路由是否已加载 */
  isDynamicRouteLoaded: boolean
  /** 动态路由列表 */
  dynamicRoutes: RouteRecordRaw[]
  /** 需要缓存的路由名称列表 */
  cachedRoutes: string[]
}

/**
 * 扩展的路由元信息类型
 *
 * 使用更严格的字段定义，避免对 RouteMeta 的索引签名过于宽松。
 * 如需向后兼容，请在必要时保留通用字符串键签名
 */
export interface ExtendedRouteMeta {
  /** 页面标题 */
  title?: string
  /** 图标名称 */
  icon?: string
  /** 是否在菜单中隐藏 */
  hidden?: boolean
  /** 是否固定在标签页 */
  affix?: boolean
  /** 是否禁用缓存 */
  noCache?: boolean
  /** 角色配置 */
  role?: RoleConfig
  /** 权限配置 */
  permission?: PermissionConfig
  /** 是否需要认证（默认 true） */
  requiresAuth?: boolean
  /** 允许的其他自定义路由元字段（仅在向后兼容时需要时保留） */
  [key: string]: unknown
}

/**
 * 组件映射表类型
 */
export type ComponentMap = Record<string, () => Promise<unknown>>

/**
 * 权限检查结果
 */
export interface PermissionCheckResult {
  /** 是否有权限 */
  hasPermission: boolean
  /** 检查失败原因 */
  reason?: string
}

// ============================================================================
// 工具类型
// ============================================================================

/**
 * 递归深度限制类型（防止无限递归）
 */
type Prev = [never, 0, 1, 2, 3, 4, 5, ...0[]]

/**
 * 递归获取所有嵌套路由路径
 */
export type NestedPaths<T extends BackendMenuItem, D extends number = 5> = D extends never
  ? never
  : T extends { children: infer C extends BackendMenuItem[] }
    ? T['path'] | NestedPaths<C[number], Prev[D]>
    : T['path']
