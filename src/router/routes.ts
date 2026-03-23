import type { RouteRecordRaw } from 'vue-router'

const Layout = () => import('@/layout/index.vue')

export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: 'Login', hidden: true },
  },
  {
    path: '/redirect',
    component: Layout,
    meta: { hidden: true },
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue'),
      },
    ],
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    meta: { title: 'Dashboard', icon: 'mdi:view-dashboard' },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: 'Analytics', icon: 'mdi:chart-line', affix: true },
      },
    ],
  },
  {
    path: '/products',
    component: Layout,
    redirect: '/products/list',
    name: 'Products',
    meta: { title: 'Products', icon: 'mdi:package-variant-closed' },
    children: [
      {
        path: 'list',
        name: 'ProductList',
        component: () => import('@/views/products/list.vue'),
        meta: { title: 'Product List' },
      },
      {
        path: 'add',
        name: 'ProductAdd',
        component: () => import('@/views/products/add.vue'),
        meta: { title: 'Add Product' },
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('@/views/products/categories.vue'),
        meta: { title: 'Categories' },
      },
    ],
  },
  {
    path: '/orders',
    component: Layout,
    redirect: '/orders/list',
    name: 'Orders',
    meta: { title: 'Orders', icon: 'mdi:clipboard-list' },
    children: [
      {
        path: 'list',
        name: 'OrderList',
        component: () => import('@/views/orders/list.vue'),
        meta: { title: 'Order List' },
      },
      {
        path: 'returns',
        name: 'OrderReturns',
        component: () => import('@/views/orders/returns.vue'),
        meta: { title: 'Returns' },
      },
    ],
  },
  {
    path: '/users',
    component: Layout,
    redirect: '/users/list',
    name: 'Users',
    meta: { title: 'Users', icon: 'mdi:account-group' },
    children: [
      {
        path: 'list',
        name: 'UserList',
        component: () => import('@/views/users/list.vue'),
        meta: { title: 'User List' },
      },
      {
        path: 'roles',
        name: 'UserRoles',
        component: () => import('@/views/users/roles.vue'),
        meta: { title: 'Roles & Permissions' },
      },
    ],
  },
  {
    path: '/marketing',
    component: Layout,
    redirect: '/marketing/coupons',
    name: 'Marketing',
    meta: { title: 'Marketing', icon: 'mdi:bullhorn' },
    children: [
      {
        path: 'coupons',
        name: 'Coupons',
        component: () => import('@/views/marketing/coupons.vue'),
        meta: { title: 'Coupons' },
      },
      {
        path: 'campaigns',
        name: 'Campaigns',
        component: () => import('@/views/marketing/campaigns.vue'),
        meta: { title: 'Campaigns' },
      },
    ],
  },
  {
    path: '/settings',
    component: Layout,
    redirect: '/settings/general',
    name: 'Settings',
    meta: { title: 'Settings', icon: 'mdi:cog' },
    children: [
      {
        path: 'general',
        name: 'GeneralSettings',
        component: () => import('@/views/settings/general.vue'),
        meta: { title: 'General' },
      },
      {
        path: 'payment',
        name: 'PaymentSettings',
        component: () => import('@/views/settings/payment.vue'),
        meta: { title: 'Payment' },
      },
    ],
  },
]
