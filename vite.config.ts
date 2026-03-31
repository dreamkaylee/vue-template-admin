import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import dayjs from 'dayjs'
import Components from 'unplugin-vue-components/vite'
import { defineConfig, loadEnv, UserConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import VueRouter from 'vue-router/vite'

import { dependencies, devDependencies, engines, name, version } from './package.json'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '') as ImportMetaEnv

  const __APP_INFO__ = {
    pkg: { name, version, engines, dependencies, devDependencies },
    lastBuildTime: dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
  }

  return {
    build: {
      target: 'esnext',
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      },
      rollupOptions: {
        output: {
          manualChunks(id: string | string[]) {
            if (id.includes('virtual:auto-icon-map') || id.includes('unplugin-icons')) {
              return 'icons'
            }
          }
        }
      }
    },
    define: {
      __APP_ENV__: JSON.stringify(mode),
      __APP_INFO__: JSON.stringify(__APP_INFO__)
    },
    plugins: [
      vue(),
      VueRouter({
        dts: 'src/types/route-map.d.ts'
      }),
      tailwindcss(),
      // 自动导入组件
      Components({
        dts: './src/types/components.d.ts',
        dirs: ['src/components', 'src/layout', 'src/views']
      }),
      vueDevTools()
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      open: true,
      proxy: {
        '/api': {
          target: env.VITE_API_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/socket.io': {
          target: env.VITE_WS_URL,
          ws: true,
          rewriteWsOrigin: true
        }
      },
      warmup: {
        clientFiles: ['./index.html', './src/views/**/*.vue', './src/layout/**/*.vue']
      }
    }
  } satisfies UserConfig
})
