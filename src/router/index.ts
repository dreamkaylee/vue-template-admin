/**
 * 路由主文件
 *
 * 负责：
 * - 创建路由实例
 * - 注册路由守卫
 * - 提供动态路由加载函数
 * - 导出路由实例和工具函数
 *
 * @module router
 */

import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { routes as staticRoutes } from './routes'
import { setupRouteGuards, resetDynamicRouteLoaded } from './guard'
import { filterHiddenRoutes } from './helper'
import { usePermissionStore } from '@/stores/permission'

// ============================================================================
// 路由实例
// ============================================================================

/**
 * 创建路由实例
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: staticRoutes,
  // 路由滚动行为
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

// ============================================================================
// 动态路由
// ============================================================================

/** 动态路由名称前缀（用于移除） */
const DYNAMIC_ROUTE_PREFIX = 'dynamic_'

/** 已注册的动态路由名称列表 */
const registeredDynamicRoutes: string[] = []

/**
 * 加载并注册动态路由
 *
 * 从 mock/menu.json 获取菜单数据，转换为路由配置并注册到路由器
 *
 * @returns Promise<void>
 *
 * @example
 * ```typescript
 * // 在路由守卫中调用
 * await loadDynamicRoutes()
 * ```
 */
export async function loadDynamicRoutes(): Promise<void> {
  try {
    // 使用 permission store 加载菜单和生成路由
    const permissionStore = usePermissionStore()
    const dynamicRoutes = await permissionStore.loadMenuAndRoutes()

    if (import.meta.env.DEV) {
      console.log('[Router] 加载到的动态路由:', dynamicRoutes)
    }

    // 验证数据
    if (!dynamicRoutes || !Array.isArray(dynamicRoutes) || dynamicRoutes.length === 0) {
      if (import.meta.env.DEV) {
        console.warn('[Router] 动态路由为空，跳过注册')
      }
      return
    }

    // 注册路由
    dynamicRoutes.forEach((route: RouteRecordRaw) => {
      // 添加动态路由标识，使用 path 生成唯一名称
      const baseName = route.name
        ? String(route.name)
        : route.path.replace(/^\//, '').replace(/\//g, '_')
      const routeName = `${DYNAMIC_ROUTE_PREFIX}${baseName}`

      // 注册路由
      router.addRoute({
        ...route,
        name: routeName
      })

      if (import.meta.env.DEV) {
        console.log(`[Router] 注册路由: ${routeName} -> ${route.path}`)
      }

      // 记录已注册的路由名称
      registeredDynamicRoutes.push(routeName)
    })

    if (import.meta.env.DEV) {
      console.log(`[Router] 动态路由加载完成，共注册 ${dynamicRoutes.length} 个路由`)
      console.log(
        '[Router] 当前所有路由:',
        router.getRoutes().map((r) => ({ name: r.name, path: r.path }))
      )
    }
  } catch (error) {
    console.error('[Router] 动态路由加载失败:', error)
    throw error
  }
}

/**
 * 移除所有动态路由
 *
 * 用于登出或重新加载路由时清理
 *
 * @example
 * ```typescript
 * // 登出时调用
 * removeDynamicRoutes()
 * ```
 */
export function removeDynamicRoutes(): void {
  registeredDynamicRoutes.forEach((routeName) => {
    router.removeRoute(routeName)
  })

  // 清空记录
  registeredDynamicRoutes.length = 0

  // 重置动态路由加载状态
  resetDynamicRouteLoaded()

  // 重置 permission store
  const permissionStore = usePermissionStore()
  permissionStore.resetPermission()

  if (import.meta.env.DEV) {
    console.log('[Router] 动态路由已移除')
  }
}

/**
 * 重新加载动态路由
 *
 * 先移除现有动态路由，再重新加载
 *
 * @returns Promise<void>
 */
export async function reloadDynamicRoutes(): Promise<void> {
  removeDynamicRoutes()
  await loadDynamicRoutes()
}

/**
 * 获取可见路由（过滤隐藏路由）
 *
 * @returns 可见路由列表
 */
export function getVisibleRoutes(): RouteRecordRaw[] {
  const allRoutes = router.getRoutes()
  return filterHiddenRoutes(allRoutes)
}

// ============================================================================
// 路由守卫注册
// ============================================================================

// 注册路由守卫
setupRouteGuards(router, loadDynamicRoutes)

// ============================================================================
// 导出
// ============================================================================

export default router

// 导出类型
export type { RouteRecordRaw }

// 导出工具函数（方便外部使用）
export { filterHiddenRoutes } from './helper'
export { checkPermission, checkRoles, checkPermissions } from './permission'
export type {
  BackendMenuItem,
  RoleConfig,
  PermissionConfig,
  UserPermissionState,
  ExtendedRouteMeta
} from './types'
