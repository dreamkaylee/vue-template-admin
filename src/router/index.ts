import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'

NProgress.configure({ showSpinner: false })

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes,
})

router.beforeEach((to) => {
  NProgress.start()

  const token = localStorage.getItem('token')

  if (to.path === '/login') {
    if (token) {
      return { path: '/' }
    }
  } else if (!token && to.meta.requiresAuth !== false) {
    return { path: '/login' }
  }
})

router.afterEach(() => {
  NProgress.done()
})

export default router
