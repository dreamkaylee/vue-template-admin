/**
 * 路由守卫
 *
 * 使用 Vue Router 5 return-based 语法（已弃用 next() 参数）
 *
 * 守卫职责：
 * - 处理权限校验（未登录跳转 401，无权限跳转 403）
 * - 处理路由不存在（跳转 404）
 * - 处理根路径跳转逻辑
 * - 处理动态路由加载
 * - 处理路由重复跳转
 *
 * @module router/guard
 */

import type { Router, RouteLocationNormalized } from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { useAuthStore } from '@/stores/auth'
import { getCurrentUser } from '@/api/auth'
import { checkPermission } from './permission'
import type { ExtendedRouteMeta } from './types'

// ============================================================================
// NProgress 配置
// ============================================================================

/** 配置 NProgress */
NProgress.configure({
  showSpinner: false, // 隐藏加载旋转图标
  minimum: 0.1, // 最小进度百分比
  easing: 'ease', // CSS 动画缓动函数
  speed: 500 // 动画速度（毫秒）
})

// ============================================================================
// 常量
// ============================================================================

/** 白名单路径（无需登录即可访问） */
const WHITE_LIST = ['/login', '/401', '/403', '/404', '/500']

/** 动态路由是否已加载 */
let isDynamicRouteLoaded = false

/**
 * 设置动态路由加载状态
 * @param loaded 是否已加载
 */
export function setDynamicRouteLoaded(loaded: boolean) {
  isDynamicRouteLoaded = loaded
}

/**
 * 获取动态路由加载状态
 * @returns 是否已加载
 */
export function getDynamicRouteLoaded() {
  return isDynamicRouteLoaded
}

// ============================================================================
// 守卫注册
// ============================================================================

/**
 * 注册路由守卫
 *
 * @param router 路由实例
 * @param loadDynamicRoutes 动态路由加载函数
 */
export function setupRouteGuards(router: Router, loadDynamicRoutes: () => Promise<void>) {
  // 全局前置守卫
  router.beforeEach(async (to, from) => {
    // 开始进度条
    NProgress.start()

    // 开发环境调试日志
    if (import.meta.env.DEV) {
      console.log('[Guard] 导航到:', to.path, '匹配的路由数:', to.matched.length)
    }

    const authStore = useAuthStore()
    const token = authStore.token
    const isLoggedIn = !!token

    if (import.meta.env.DEV) {
      console.log('[Guard] token:', token ? '存在' : '不存在', 'isLoggedIn:', isLoggedIn)
    }

    // 1. 处理白名单路径
    if (WHITE_LIST.includes(to.path)) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 白名单路径，直接通过')
      }
      // 进入白名单路径时重置动态路由加载状态
      // 确保下次访问业务页面时重新加载路由（登录页 → 登录后、404页 → 导航后等场景）
      isDynamicRouteLoaded = false
      // 已登录用户访问登录页，重定向到首页
      if (to.path === '/login' && isLoggedIn) {
        return { path: '/' }
      }
      return
    }

    // 2. 未登录处理
    if (!isLoggedIn) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 未登录，跳转到登录页')
      }
      // 重置动态路由加载状态，确保重新登录后能正确加载路由
      isDynamicRouteLoaded = false
      return {
        path: '/login',
        query: { redirect: to.fullPath }
      }
    }

    // 3. 获取用户信息（如果用户信息为空）
    if (!authStore.userInfo.id) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 用户信息为空，开始获取用户信息')
      }
      try {
        const userInfo = await getCurrentUser()
        authStore.setUserInfo(userInfo)
        if (import.meta.env.DEV) {
          console.log('[Guard] 用户信息获取成功:', userInfo)
        }
      } catch (error) {
        console.error('[Route Guard] 获取用户信息失败:', error)
        // token 可能已过期，清除登录状态
        authStore.resetAuth()
        // 重置动态路由加载状态，确保重新登录后能正确加载路由
        isDynamicRouteLoaded = false
        return {
          path: '/login',
          query: { redirect: to.fullPath }
        }
      }
    }

    // 4. 动态路由加载
    // 已登录用户首次访问业务页面时，加载动态路由
    // 不依赖于路由是否匹配（静态路由如 /dashboard 也会匹配，但仍需加载动态路由以渲染菜单）
    const isOnlyFallback =
      to.matched.length >= 1 && to.matched.every((r) => r.path === '/:pathMatch(.*)*')

    if (import.meta.env.DEV) {
      console.log(
        '[Guard] 动态路由加载状态:',
        isDynamicRouteLoaded,
        '是否只有兜底路由:',
        isOnlyFallback
      )
    }

    if (!isDynamicRouteLoaded) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 开始加载动态路由，目标路径:', to.fullPath)
      }
      try {
        await loadDynamicRoutes()
        isDynamicRouteLoaded = true
        if (import.meta.env.DEV) {
          console.log('[Guard] 动态路由加载完成，重新导航到:', to.fullPath)
        }
        // 重新导航到目标路由（因为动态路由已注册）
        return { path: to.fullPath }
      } catch (error) {
        console.error('[Route Guard] 动态路由加载失败:', error)
        return { path: '/500' }
      }
    }

    // 4c. 动态路由已加载，但仍只有兜底路由匹配
    // 说明目标路径不存在，根据登录状态决定跳转
    if (isDynamicRouteLoaded && isOnlyFallback) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 路由不存在，根据登录状态跳转')
      }
      if (isLoggedIn) {
        return { path: '/404' }
      }
      return {
        path: '/login',
        query: { redirect: to.fullPath }
      }
    }

    if (import.meta.env.DEV) {
      console.log('[Guard] 动态路由已加载，继续处理')
    }

    // 5. 根路径处理（在动态路由加载之后）
    if (to.path === '/') {
      if (import.meta.env.DEV) {
        console.log('[Guard] 根路径，重定向到 /dashboard')
      }
      return { path: '/dashboard' }
    }

    // 6. 权限校验
    const meta = to.meta as ExtendedRouteMeta
    if (import.meta.env.DEV) {
      console.log('[Guard] 路由 meta:', meta)
    }
    const hasAccess = checkPermission(authStore.userRoles, authStore.userPermissions, meta)
    if (import.meta.env.DEV) {
      console.log(
        '[Guard] 权限检查结果:',
        hasAccess,
        '用户角色:',
        authStore.userRoles,
        '用户权限:',
        authStore.userPermissions
      )
    }

    if (!hasAccess) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 无权限，跳转到 403')
      }
      return { path: '/403' }
    }

    // 7. 处理重复跳转（完全相同的完整路径）
    if (to.fullPath === from.fullPath) {
      if (import.meta.env.DEV) {
        console.log('[Guard] 重复跳转，取消')
      }
      return false
    }

    if (import.meta.env.DEV) {
      console.log('[Guard] 导航通过')
    }
  })

  // 全局解析守卫
  router.beforeResolve(async (to) => {
    // 业务级别的路由校验逻辑
    // 可在此处添加：页面访问日志、埋点统计等

    // 示例：检查路由是否需要特定的前置条件
    const meta = to.meta as ExtendedRouteMeta

    if (meta?.requiresAuth === false) {
      // 不需要认证的路由，直接通过
      return
    }

    // 其他业务级别的校验可以在此添加
  })

  // 全局后置守卫
  router.afterEach((to, from, failure) => {
    // 结束进度条
    NProgress.done()

    // 路由跳转失败处理
    if (failure) {
      console.error('[Route Guard] 路由跳转失败:', failure)
      return
    }

    // 设置页面标题
    const meta = to.meta as ExtendedRouteMeta
    if (meta?.title) {
      document.title = `${meta.title} - Vue Template Admin`
    }

    // 路由跳转日志（开发环境）
    if (import.meta.env.DEV) {
      console.log(`[Route] ${from.path} → ${to.path}`)
    }
  })

  // 路由错误捕获
  router.onError((error) => {
    console.error('[Route Error]', error)
    NProgress.done()
    if (router.currentRoute.value.path !== '/500') {
      router.push({ path: '/500' }).catch(() => {
        window.location.href = '/500' // 兜底
      })
    }
  })
}

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 检查路由是否在白名单中
 * @param path 路由路径
 * @returns 是否在白名单中
 */
export function isWhiteListPath(path: string): boolean {
  return WHITE_LIST.includes(path)
}

/**
 * 添加白名单路径
 * @param path 路径
 */
export function addWhiteListPath(path: string) {
  if (!WHITE_LIST.includes(path)) {
    WHITE_LIST.push(path)
  }
}

/**
 * 重置动态路由加载状态（用于登出后重新加载）
 */
export function resetDynamicRouteLoaded() {
  isDynamicRouteLoaded = false
}
