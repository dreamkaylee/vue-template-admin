import './styles/main.css'

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'

import App from './App.vue'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)

// 纯动态导入 router，避免 Vite 警告
const token = localStorage.getItem('access_token')
if (token) {
  // 有 token 时预加载动态路由
  const routerModule = await import('./router')
  const router = routerModule.default
  const { loadDynamicRoutes } = routerModule

  try {
    await loadDynamicRoutes()
    if (import.meta.env.DEV) {
      console.log('[App] 动态路由预加载完成')
    }
  } catch (error) {
    console.error('[App] 动态路由预加载失败:', error)
  }

  app.use(router)
  app.mount('#app')
} else {
  // 无 token 时直接挂载
  const routerModule = await import('./router')
  const router = routerModule.default
  app.use(router)
  app.mount('#app')
}
