import './styles/main.css'

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)

// 在挂载应用之前，检查是否有 token
// 如果有 token，先加载动态路由，然后再挂载应用
// 这样可以确保直接访问动态路由时，路由已经注册
const token = localStorage.getItem('access_token')
if (token) {
  // 动态导入 loadDynamicRoutes，避免循环依赖
  import('./router').then(async ({ loadDynamicRoutes }) => {
    try {
      await loadDynamicRoutes()
      console.log('[App] 动态路由预加载完成')
    } catch (error) {
      console.error('[App] 动态路由预加载失败:', error)
    } finally {
      app.use(router)
      app.mount('#app')
    }
  })
} else {
  app.use(router)
  app.mount('#app')
}
