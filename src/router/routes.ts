/**
 * 静态路由配置
 *
 * 包含：
 * - 应用入口（工作台）
 * - 登录页
 * - 重定向页
 * - 错误页面（401、403、404、500）
 * - 占位页
 * - 404 兜底路由
 *
 * 动态路由（需要权限控制的业务页面）从 mock/menu.json 获取，通过 permission store 管理
 *
 * @module router/routes
 */

import type { RouteRecordRaw } from 'vue-router'

const Layout = () => import('@/layout/index.vue')

/**
 * 静态路由列表
 *
 * 这些路由在应用启动时就注册
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', hidden: true }
  },
  {
    path: '/redirect',
    component: Layout,
    meta: { hidden: true },
    children: [
      {
        path: ':path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '/401',
    name: 'Unauthorized',
    component: () => import('@/views/error/401.vue'),
    meta: { title: '401', hidden: true }
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '403', hidden: true }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404', hidden: true }
  },
  {
    path: '/500',
    name: 'ServerError',
    component: () => import('@/views/error/500.vue'),
    meta: { title: '500', hidden: true }
  },
  {
    path: '/placeholder',
    name: 'Placeholder',
    component: () => import('@/views/error/Placeholder.vue'),
    meta: { title: '占位页', hidden: true }
  },
  // 应用入口（工作台）- 静态路由，始终可访问
  // 注意：不在这里设置 redirect，而是在路由守卫中处理
  // 因为 redirect 会在守卫之前执行，此时动态路由还没加载
  {
    path: '/',
    name: 'Root',
    component: Layout,
    meta: { title: '工作台', hidden: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '分析概览', icon: 'mdi:chart-line', affix: true }
      }
    ]
  },
  // 404 兜底路由（必须放在最后）
  // 注意：不能使用 redirect，否则重定向会在守卫之前执行，导致未登录用户看到 404 而非跳转登录页
  {
    path: '/:pathMatch(.*)*',
    name: 'CatchAll',
    component: () => import('@/views/error/404.vue'),
    meta: { hidden: true }
  }
]
