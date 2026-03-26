import type { RouteRecordRaw } from 'vue-router'

const Layout = () => import('@/layout/index.vue')

export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: '登录',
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
    name: '401',
    component: () => import('@/views/error/401.vue'),
    meta: { title: '401', hidden: true }
  },
  {
    path: '/403',
    name: '403',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '403', hidden: true }
  },
  {
    path: '/404',
    name: '404',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404', hidden: true }
  },
  {
    path: '/500',
    name: '500',
    component: () => import('@/views/error/500.vue'),
    meta: { title: '500', hidden: true }
  },
  {
    path: '/placeholder',
    name: 'Placeholder',
    component: () => import('@/views/error/Placeholder.vue'),
    meta: { title: '占位页', hidden: true }
  }
]

export const asyncRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: '工作台',
    component: Layout,
    redirect: '/dashboard',
    meta: { title: '工作台', icon: 'mdi:view-dashboard', roles: ['admin', 'editor'] },
    children: [
      {
        path: 'dashboard',
        name: '分析概览',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '分析概览', icon: 'mdi:chart-line', affix: true }
      }
    ]
  },
  {
    path: '/products',
    component: Layout,
    redirect: '/products/center/list',
    name: '商品管理',
    meta: { title: '商品管理', icon: 'mdi:package-variant-closed', roles: ['admin'] },
    children: [
      {
        path: 'center',
        name: '商品中心',
        meta: { title: '商品中心' },
        redirect: '/products/center/list',
        children: [
          {
            path: 'list',
            name: '商品列表',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '商品列表' }
          },
          {
            path: 'add',
            name: '新增商品',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '新增商品' }
          }
        ]
      },
      {
        path: 'categories',
        name: '商品分类',
        meta: { title: '商品分类' },
        redirect: '/products/categories/manage',
        children: [
          {
            path: 'manage',
            name: '分类管理',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '分类管理' }
          }
        ]
      }
    ]
  },
  {
    path: '/orders',
    component: Layout,
    redirect: '/orders/center/list',
    name: '订单管理',
    meta: { title: '订单管理', icon: 'mdi:clipboard-list', roles: ['admin', 'editor'] },
    children: [
      {
        path: 'center',
        name: '订单中心',
        meta: { title: '订单中心' },
        redirect: '/orders/center/list',
        children: [
          {
            path: 'list',
            name: '订单列表',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '订单列表' }
          }
        ]
      },
      {
        path: 'refund',
        name: '退单管理',
        meta: { title: '退单管理' },
        redirect: '/orders/refund/list',
        children: [
          {
            path: 'list',
            name: '退单列表',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '退单列表' }
          }
        ]
      }
    ]
  },
  {
    path: '/users',
    component: Layout,
    redirect: '/users/center/list',
    name: '用户管理',
    meta: { title: '用户管理', icon: 'mdi:account-group', roles: ['admin'] },
    children: [
      {
        path: 'center',
        name: '用户中心',
        meta: { title: '用户中心' },
        redirect: '/users/center/list',
        children: [
          {
            path: 'list',
            name: '用户列表',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '用户列表' }
          }
        ]
      },
      {
        path: 'permission',
        name: '权限管理',
        meta: { title: '权限管理' },
        redirect: '/users/permission/roles',
        children: [
          {
            path: 'roles',
            name: '角色权限',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '角色权限' }
          }
        ]
      }
    ]
  },
  {
    path: '/marketing',
    component: Layout,
    redirect: '/marketing/promotion/coupons',
    name: '营销管理',
    meta: { title: '营销管理', icon: 'mdi:bullhorn', roles: ['admin', 'editor'] },
    children: [
      {
        path: 'promotion',
        name: '促销活动',
        meta: { title: '促销活动' },
        redirect: '/marketing/promotion/coupons',
        children: [
          {
            path: 'coupons',
            name: '优惠券管理',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '优惠券管理' }
          },
          {
            path: 'campaigns',
            name: '营销活动',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '营销活动' }
          }
        ]
      }
    ]
  },
  {
    path: '/settings',
    component: Layout,
    redirect: '/settings/basic/general',
    name: '系统设置',
    meta: { title: '系统设置', icon: 'mdi:cog', roles: ['admin'] },
    children: [
      {
        path: 'basic',
        name: '基础配置',
        meta: { title: '基础配置' },
        redirect: '/settings/basic/general',
        children: [
          {
            path: 'general',
            name: '通用设置',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '通用设置' }
          }
        ]
      },
      {
        path: 'payment',
        name: '支付配置',
        meta: { title: '支付配置' },
        redirect: '/settings/payment/methods',
        children: [
          {
            path: 'methods',
            name: '支付方式',
            component: () => import('@/views/error/Placeholder.vue'),
            meta: { title: '支付方式' }
          }
        ]
      }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/404', meta: { hidden: true } }
]
