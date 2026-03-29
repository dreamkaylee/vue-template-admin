/**
 * 路由工具函数
 *
 * 提供路由数据转换、过滤、深拷贝等工具函数
 *
 * @module router/helper
 */

import type { RouteRecordRaw } from 'vue-router'
import type { BackendMenuItem, ExtendedRouteMeta, ComponentMap } from './types'
import { mergePermissionMeta, checkPermission } from './permission'

// ============================================================================
// 组件映射
// ============================================================================

/**
 * 使用 Vite 的 import.meta.glob 动态导入所有视图组件
 *
 * 这样可以实现组件懒加载，避免一次性加载所有组件
 */
const viewModules = import.meta.glob('@/views/**/*.vue')

/**
 * 组件映射表（用于特殊组件映射）
 *
 * 只保留 Glob 无法覆盖的特殊组件。与 import.meta.glob 产生的视图组件映射互斥。
 * 例如 layout/index 会保留，因为它位于 src/layout 下，不在 @/views 下，glob 无法匹配。
 */
const componentMap: ComponentMap = {
  // Layout 组件：glob 将无法匹配，仍然需要直接提供
  'layout/index': () => import('@/layout/index.vue')
}

// ============================================================================
// 组件加载
// ============================================================================

/**
 * 将组件路径转换为实际组件加载函数
 *
 * @param component 组件路径，如 'dashboard/index' 或 'layout/index'
 * @returns 组件加载函数
 *
 * @example
 * ```typescript
 * const loader = loadComponent('dashboard/index')
 * // 返回 () => import('@/views/dashboard/index.vue')
 * ```
 */
export function loadComponent(component: string): () => Promise<unknown> {
  // 1. 优先从组件映射表中查找
  const mappedComponent = componentMap[component]
  if (mappedComponent) {
    return mappedComponent
  }

  // 2. 尝试通过 glob 匹配
  const normalizedPath = `/src/views/${component}.vue`
  const loader = viewModules[normalizedPath]
  if (loader) {
    return loader
  }

  // 3. 兜底：返回重定向组件
  if (import.meta.env.DEV) {
    console.warn(`[Router Helper] 组件未找到: ${component}，使用重定向组件`)
  }
  // 确保返回有效的组件加载函数
  return componentMap['redirect/index'] ?? (() => import('@/views/redirect/index.vue'))
}

// ============================================================================
// 路由数据转换
// ============================================================================

/**
 * 将后端菜单数据转换为路由配置
 *
 * @param menus 后端菜单数据
 * @param parentMeta 父级路由元信息（用于权限继承）
 * @returns 路由配置数组
 *
 * @example
 * ```typescript
 * const routes = convertMenusToRoutes(backendMenus)
 * routes.forEach(route => router.addRoute(route))
 * ```
 */
export function convertMenusToRoutes(
  menus: BackendMenuItem[],
  parentMeta?: BackendMenuItem['meta']
): RouteRecordRaw[] {
  return menus.map((menu) => {
    // 合并父级和当前的元信息（子路由配置优先）
    const mergedMeta = mergePermissionMeta(parentMeta, menu.meta)

    const route = {
      path: menu.path,
      name: menu.name,
      component: menu.component ? loadComponent(menu.component) : undefined,
      redirect: menu.redirect,
      meta: convertToExtendedMeta(mergedMeta, menu.id),
      children: menu.children ? convertMenusToRoutes(menu.children, mergedMeta) : undefined
    } as RouteRecordRaw

    return route
  })
}

/**
 * 将后端菜单元信息转换为扩展的路由元信息
 *
 * @param meta 后端菜单元信息
 * @param _id 菜单ID（未使用，保留用于将来扩展）
 * @returns 扩展的路由元信息
 */
function convertToExtendedMeta(
  meta: BackendMenuItem['meta'],
  _id: string | number
): ExtendedRouteMeta {
  return {
    title: meta?.title,
    icon: meta?.icon,
    hidden: meta?.hidden ?? false,
    affix: meta?.affix ?? false,
    noCache: meta?.noCache ?? false,
    role: meta?.role,
    permission: meta?.permission,
    requiresAuth: true
  } satisfies ExtendedRouteMeta
}

// ============================================================================
// 路由过滤
// ============================================================================

/**
 * 过滤隐藏的路由
 *
 * 注意：此过滤仅用于菜单渲染，不影响路由注册
 *
 * @param routes 路由配置数组
 * @returns 过滤后的路由配置数组
 *
 * @example
 * ```typescript
 * const visibleRoutes = filterHiddenRoutes(routes)
 * // 用于菜单渲染
 * ```
 */
export function filterHiddenRoutes(routes: readonly RouteRecordRaw[]): RouteRecordRaw[] {
  return routes
    .filter((route) => !(route.meta as ExtendedRouteMeta)?.hidden)
    .map((route) => {
      const filtered = { ...route }
      if (route.children) {
        filtered.children = filterHiddenRoutes(route.children)
      }
      return filtered
    })
}

/**
 * 过滤无权限的路由
 *
 * @param routes 路由配置数组
 * @param userRoles 用户角色列表
 * @param userPermissions 用户权限码列表
 * @returns 过滤后的路由配置数组
 */
export function filterRoutesByPermission(
  routes: readonly RouteRecordRaw[],
  userRoles: string[],
  userPermissions: string[]
): RouteRecordRaw[] {
  return routes
    .filter((route) => {
      const meta = route.meta as ExtendedRouteMeta
      return checkPermission(userRoles, userPermissions, meta)
    })
    .map((route) => {
      const filtered = { ...route }
      if (route.children) {
        filtered.children = filterRoutesByPermission(route.children, userRoles, userPermissions)
      }
      return filtered
    })
}

// ============================================================================
// 路由工具函数
// ============================================================================

/**
 * 路由数据深拷贝
 *
 * NOTE:
 * - If you still rely on this function, it preserves function references on `component`.
 * - If this function is no longer used anywhere, consider removing it or marking as deprecated.
 *
 * @deprecated Since there are no current call sites, this function is deprecated and may be removed in a future release.
 * @param routes 路由配置数组
 * @returns 深拷贝后的路由配置数组
 */
export function deepCopyRoutes(routes: readonly RouteRecordRaw[]): RouteRecordRaw[] {
  // Recursively deep copy routes while preserving function references (e.g. component)
  // If a route has children, copy them recursively as well.
  return routes.map((route): RouteRecordRaw => {
    // Build a shallow copy first to satisfy type expectations
    const copy = {
      ...route,
      component: route.component,
      // children will be assigned below to ensure proper typing
      children: undefined as RouteRecordRaw[] | undefined
    } as RouteRecordRaw

    if (route.children) {
      copy.children = deepCopyRoutes(route.children as readonly RouteRecordRaw[])
    }

    return copy
  })
}

/**
 * 获取所有需要缓存的路由名称
 *
 * @param routes 路由配置数组
 * @returns 需要缓存的路由名称列表
 */
export function getCachedRouteNames(routes: readonly RouteRecordRaw[]): string[] {
  const names: string[] = []

  const collectNames = (routeList: readonly RouteRecordRaw[]) => {
    for (const route of routeList) {
      const meta = route.meta as ExtendedRouteMeta
      // 不禁用缓存且有名称的路由
      if (route.name && !meta?.noCache) {
        names.push(route.name as string)
      }
      if (route.children) {
        collectNames(route.children)
      }
    }
  }

  collectNames(routes)
  return names
}

/**
 * 获取所有固定在标签页的路由名称
 *
 * @param routes 路由配置数组
 * @returns 固定标签页的路由名称列表
 */
export function getAffixRouteNames(routes: readonly RouteRecordRaw[]): string[] {
  const names: string[] = []

  const collectAffixNames = (routeList: readonly RouteRecordRaw[]) => {
    for (const route of routeList) {
      const meta = route.meta as ExtendedRouteMeta
      if (route.name && meta?.affix) {
        names.push(route.name as string)
      }
      if (route.children) {
        collectAffixNames(route.children)
      }
    }
  }

  collectAffixNames(routes)
  return names
}

/**
 * 嵌套路由扁平化
 *
 * 将嵌套路由结构扁平化为一维数组
 *
 * @param routes 路由配置数组
 * @returns 扁平化的路由配置数组
 */
export function flattenRoutes(routes: readonly RouteRecordRaw[]): RouteRecordRaw[] {
  const result: RouteRecordRaw[] = []

  const flatten = (routeList: readonly RouteRecordRaw[]) => {
    for (const route of routeList) {
      result.push(route)
      if (route.children) {
        flatten(route.children)
      }
    }
  }

  flatten(routes)
  return result
}

/**
 * 根据路径查找路由
 *
 * @param routes 路由配置数组
 * @param path 路由路径
 * @returns 找到的路由配置，未找到返回 undefined
 */
export function findRouteByPath(
  routes: readonly RouteRecordRaw[],
  path: string
): RouteRecordRaw | undefined {
  for (const route of routes) {
    if (route.path === path) {
      return route
    }
    if (route.children) {
      const found = findRouteByPath(route.children, path)
      if (found) {
        return found
      }
    }
  }
  return undefined
}

/**
 * 根据名称查找路由
 *
 * @param routes 路由配置数组
 * @param name 路由名称
 * @returns 找到的路由配置，未找到返回 undefined
 */
export function findRouteByName(
  routes: readonly RouteRecordRaw[],
  name: string
): RouteRecordRaw | undefined {
  for (const route of routes) {
    if (route.name === name) {
      return route
    }
    if (route.children) {
      const found = findRouteByName(route.children, name)
      if (found) {
        return found
      }
    }
  }
  return undefined
}

/**
 * 路由路径拼接
 *
 * @param parentPath 父路径
 * @param childPath 子路径
 * @returns 拼接后的路径
 */
export function joinRoutePath(parentPath: string, childPath: string): string {
  const parent = parentPath.endsWith('/') ? parentPath.slice(0, -1) : parentPath
  const child = childPath.startsWith('/') ? childPath.slice(1) : childPath
  return `${parent}/${child}`
}
