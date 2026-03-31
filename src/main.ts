import './styles/main.css'

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'

import App from './App.vue'
import Icon from './components/IconifyOffline.vue'

const app = createApp(App)

app.component('Icon', Icon)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)

// 纯动态导入 router
const token = localStorage.getItem('access_token')
// 提前统一导入 router 模块，避免重复导入
const routerModule = await import('./router')
const router = routerModule.default

if (token) {
  // 有 token 时预加载动态路由
  const { loadDynamicRoutes } = routerModule
  try {
    await loadDynamicRoutes()
    if (import.meta.env.DEV) {
      console.log('[App] 动态路由预加载完成')
    }
  } catch (error) {
    console.error('[App] 动态路由预加载失败:', error)
  }
}

app.use(router)
app.mount('#app')
