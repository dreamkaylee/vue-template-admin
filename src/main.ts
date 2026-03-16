import 'vue-color/style.css'
import './styles/main.css'

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import 'vue-color/style.css'

import App from './App.vue'
import router from './router'

import { MotionPlugin } from '@vueuse/motion'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(MotionPlugin)

app.mount('#app')
