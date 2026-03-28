/**
 * 权限状态管理
 *
 * 负责：
 * - 存储动态菜单数据
 * - 提供菜单过滤和获取方法
 * - 管理路由加载状态
 *
 * @module stores/permission
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import type { BackendMenuItem } from '@/router/types'
import { getMenuList } from '@/api/menu'
import { convertMenusToRoutes, filterHiddenRoutes } from '@/router/helper'
import { useAuthStore } from './auth'

/**
 * 权限状态管理 Store
 */
export const usePermissionStore = defineStore(
  'permission',
  () => {
    // ============================================================================
    // 状态
    // ============================================================================

    /** 后端菜单原始数据 */
    const backendMenus = ref<BackendMenuItem[]>([])

    /** 动态路由列表（已转换） */
    const dynamicRoutes = ref<RouteRecordRaw[]>([])

    /** 菜单是否已加载 */
    const isMenuLoaded = ref(false)

    // ============================================================================
    // 计算属性
    // ============================================================================

    /**
     * 可见菜单路由（过滤隐藏路由）
     */
    const visibleMenus = computed(() => {
      return filterHiddenRoutes(dynamicRoutes.value)
    })

    /**
     * 需要缓存的路由名称列表
     */
    const cachedRouteNames = computed(() => {
      const names: string[] = []

      const collectNames = (routes: RouteRecordRaw[]) => {
        for (const route of routes) {
          if (route.name && !route.meta?.noCache) {
            names.push(route.name as string)
          }
          if (route.children) {
            collectNames(route.children)
          }
        }
      }

      collectNames(dynamicRoutes.value)
      return names
    })

    // ============================================================================
    // 方法
    // ============================================================================

    /**
     * 从后端获取菜单数据
     */
    async function fetchMenus(): Promise<BackendMenuItem[]> {
      try {
        const menus = await getMenuList()
        backendMenus.value = menus
        return menus
      } catch (error) {
        console.error('[Permission Store] 获取菜单失败:', error)
        throw error
      }
    }

    /**
     * 生成动态路由
     *
     * @param menus 后端菜单数据（可选，不传则使用已缓存的数据）
     */
    function generateRoutes(menus?: BackendMenuItem[]): RouteRecordRaw[] {
      const menuData = menus ?? backendMenus.value

      if (!menuData || !Array.isArray(menuData)) {
        console.warn('[Permission Store] 菜单数据为空，返回空路由列表')
        return []
      }

      const routes = convertMenusToRoutes(menuData)
      dynamicRoutes.value = routes
      return routes
    }

    /**
     * 加载菜单并生成路由
     *
     * 通常在登录后或应用初始化时调用
     */
    async function loadMenuAndRoutes(): Promise<RouteRecordRaw[]> {
      try {
        const menus = await fetchMenus()
        const routes = generateRoutes(menus)
        isMenuLoaded.value = true
        return routes
      } catch (error) {
        console.error('[Permission Store] 加载菜单和路由失败:', error)
        throw error
      }
    }

    /**
     * 重置权限状态
     *
     * 用于登出时清空数据
     */
    function resetPermission() {
      backendMenus.value = []
      dynamicRoutes.value = []
      isMenuLoaded.value = false
    }

    /**
     * 重新加载菜单和路由
     *
     * 用于权限变更后刷新
     */
    async function reloadMenuAndRoutes(): Promise<RouteRecordRaw[]> {
      resetPermission()
      return await loadMenuAndRoutes()
    }

    return {
      // 状态
      backendMenus,
      dynamicRoutes,
      isMenuLoaded,

      // 计算属性
      visibleMenus,
      cachedRouteNames,

      // 方法
      fetchMenus,
      generateRoutes,
      loadMenuAndRoutes,
      resetPermission,
      reloadMenuAndRoutes
    }
  },
  {
    persist: false
  }
)
