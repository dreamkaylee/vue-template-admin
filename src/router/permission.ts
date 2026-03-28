/**
 * 权限判断核心逻辑
 *
 * 实现 checkPermission 函数，支持 role 和 permission 分离的权限控制
 * 支持 orRole 实现权限码与角色的灵活组合
 *
 * @module router/permission
 */

import type { BackendMenuItem, RoleConfig, PermissionConfig, UserPermissionState } from './types'

// ============================================================================
// 核心权限判断函数
// ============================================================================

/**
 * 检查用户是否有权限访问路由
 *
 * 判断优先级：
 * 1. 如果 meta.permission 存在：
 *    - 先检查 permission.value（根据 mode 判断）
 *    - 再检查 permission.orRole（如果存在，根据 mode 判断）
 *    - 最终结果：(permission.value 满足) OR (permission.orRole 满足)
 * 2. 如果 meta.role 存在（且无 meta.permission）：
 *    - 直接根据 role.value 和 role.mode 判断
 * 3. 如果两者都不存在：视为公开路由，返回 true
 *
 * @param userRoles 用户角色列表
 * @param userPermissions 用户权限码列表
 * @param routeMeta 路由元信息
 * @returns 是否有权限
 *
 * @example
 * ```typescript
 * const hasAccess = checkPermission(
 *   ['admin', 'manager'],
 *   ['product:view', 'product:edit'],
 *   { permission: { value: ['product:view'], orRole: ['admin'] } }
 * )
 * // 返回 true：用户有 product:view 权限
 * ```
 */
export function checkPermission(
  userRoles: string[],
  userPermissions: string[],
  routeMeta: BackendMenuItem['meta']
): boolean {
  // 无 meta 配置，视为公开路由
  if (!routeMeta) {
    return true
  }

  const { permission, role } = routeMeta

  // 优先级1：检查 permission 配置
  if (permission) {
    return checkPermissionConfig(userRoles, userPermissions, permission)
  }

  // 优先级2：检查 role 配置
  if (role) {
    return checkRoleConfig(userRoles, role)
  }

  // 无任何权限配置，视为公开路由
  return true
}

// ============================================================================
// 权限配置检查
// ============================================================================

/**
 * 检查 permission 配置
 *
 * 逻辑：(permission.value 满足) OR (permission.orRole 满足)
 *
 * @param userRoles 用户角色列表
 * @param userPermissions 用户权限码列表
 * @param config 权限配置
 * @returns 是否有权限
 */
export function checkPermissionConfig(
  userRoles: string[],
  userPermissions: string[],
  config: PermissionConfig
): boolean {
  const { value, mode = 'and', orRole } = config

  // 检查权限码
  const permissionSatisfied = checkPermissions(userPermissions, value, mode)

  // 如果权限码满足，直接返回 true
  if (permissionSatisfied) {
    return true
  }

  // 检查 orRole（如果存在）
  if (orRole && orRole.length > 0) {
    // orRole 默认使用 'or' 模式（任一角色即可）
    return checkRoles(userRoles, orRole, 'or')
  }

  // 权限码不满足且无 orRole，返回 false
  return false
}

// ============================================================================
// 角色配置检查
// ============================================================================

/**
 * 检查 role 配置
 *
 * @param userRoles 用户角色列表
 * @param config 角色配置
 * @returns 是否有权限
 */
export function checkRoleConfig(userRoles: string[], config: RoleConfig): boolean {
  const { value, mode = 'and' } = config
  return checkRoles(userRoles, value, mode)
}

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 检查用户是否满足角色要求
 *
 * @param userRoles 用户角色列表
 * @param requiredRoles 必需角色列表
 * @param mode 匹配模式：'and' 需全部满足，'or' 满足其一即可
 * @returns 是否满足
 *
 * @example
 * ```typescript
 * // or 模式：具备 admin 或 manager 其一即可
 * checkRoles(['user', 'manager'], ['admin', 'manager'], 'or') // true
 *
 * // and 模式：必须同时具备 admin 和 manager
 * checkRoles(['admin', 'manager'], ['admin', 'manager'], 'and') // true
 * checkRoles(['admin'], ['admin', 'manager'], 'and') // false
 * ```
 */
export function checkRoles(
  userRoles: string[],
  requiredRoles: string[],
  mode: 'and' | 'or' = 'and'
): boolean {
  if (requiredRoles.length === 0) {
    return true
  }

  if (mode === 'or') {
    return requiredRoles.some((role) => userRoles.includes(role))
  }

  return requiredRoles.every((role) => userRoles.includes(role))
}

/**
 * 检查用户是否满足权限码要求
 *
 * @param userPermissions 用户权限码列表
 * @param requiredPermissions 必需权限码列表
 * @param mode 匹配模式：'and' 需全部满足，'or' 满足其一即可
 * @returns 是否满足
 *
 * @example
 * ```typescript
 * // or 模式：具备 view 或 edit 其一即可
 * checkPermissions(['product:view'], ['product:view', 'product:edit'], 'or') // true
 *
 * // and 模式：必须同时具备 view 和 edit
 * checkPermissions(['product:view', 'product:edit'], ['product:view', 'product:edit'], 'and') // true
 * checkPermissions(['product:view'], ['product:view', 'product:edit'], 'and') // false
 * ```
 */
export function checkPermissions(
  userPermissions: string[],
  requiredPermissions: string[],
  mode: 'and' | 'or' = 'and'
): boolean {
  if (requiredPermissions.length === 0) {
    return true
  }

  if (mode === 'or') {
    return requiredPermissions.some((perm) => userPermissions.includes(perm))
  }

  return requiredPermissions.every((perm) => userPermissions.includes(perm))
}

/**
 * 检查用户是否有权限访问指定路由
 *
 * @param userState 用户权限状态
 * @param routeMeta 路由元信息
 * @returns 是否有权限
 */
export function hasRoutePermission(
  userState: UserPermissionState,
  routeMeta: BackendMenuItem['meta']
): boolean {
  return checkPermission(userState.roles, userState.permissions, routeMeta)
}

/**
 * 合并父路由和子路由的权限配置
 *
 * 子路由配置优先于父路由，未配置的字段继承父路由
 *
 * @param parentMeta 父路由元信息
 * @param childMeta 子路由元信息
 * @returns 合并后的元信息
 */
export function mergePermissionMeta(
  parentMeta: BackendMenuItem['meta'],
  childMeta: BackendMenuItem['meta']
): BackendMenuItem['meta'] {
  if (!parentMeta) {
    return childMeta
  }

  if (!childMeta) {
    return parentMeta
  }

  return {
    ...parentMeta,
    ...childMeta,
    // 权限配置特殊处理：子路由未配置时继承父路由
    role: childMeta.role ?? parentMeta.role,
    permission: childMeta.permission ?? parentMeta.permission
  }
}
