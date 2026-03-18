<script setup lang="ts">
import { routes } from '@/router/routes'
import { useSettingsStore } from '@/stores/settings'
import { Icon } from '@iconify/vue'
import { computed, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SidebarItem from './SidebarItem.vue'

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()

const activePrimary = ref('')

// Accordion Context for Single Mode
const currentOpenChild = ref<string>('')
provide('accordion-context', {
  currentOpenChild,
  setOpenChild: (path: string) => {
    currentOpenChild.value = path
  },
})

// Filter out routes that are not menu items
const menuRoutes = computed(() => routes.filter((r) => !r.meta?.hidden))

const sidebarStyleClasses = computed(() => {
  switch (settingsStore.menuStyle) {
    case 'white':
      return 'bg-white border-r border-gray-100 text-slate-700'
    case 'klein':
      return 'bg-klein-texture text-white border-r border-blue-800/50'
    case 'fantasy':
      return 'bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900 text-white border-r border-purple-800/30'
    case 'dark':
    default:
      return 'bg-slate-900 text-white border-r border-slate-800'
  }
})

const primaryItemClasses = (isActive: boolean) => {
  if (isActive) return 'bg-primary text-white shadow-md shadow-primary/50'

  switch (settingsStore.menuStyle) {
    case 'white':
      return 'text-slate-500 hover:bg-primary/10 hover:text-primary'
    case 'klein':
      return 'text-blue-200 hover:bg-white/10 hover:text-white'
    case 'fantasy':
      return 'text-purple-200 hover:bg-white/10 hover:text-white'
    case 'dark':
    default:
      return 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
  }
}

const bottomActionClasses = computed(() => {
  switch (settingsStore.menuStyle) {
    case 'white':
      return 'text-slate-500 hover:bg-gray-100 hover:text-primary border-gray-100'
    case 'klein':
      return 'text-blue-200 hover:bg-white/10 hover:text-white border-blue-800/50 bg-white/5'
    case 'fantasy':
      return 'text-purple-200 hover:bg-white/10 hover:text-white border-purple-800/30 bg-white/5'
    case 'dark':
    default:
      return 'text-slate-400 hover:bg-slate-800 hover:text-white border-slate-800 bg-slate-800'
  }
})

// Find the active primary menu based on current route
watch(
  () => route.path,
  (path) => {
    // Sort routes by path length descending to ensure we match the most specific path first
    // e.g., match '/products' before '/'
    const sortedRoutes = [...menuRoutes.value].sort((a, b) => b.path.length - a.path.length)

    const matched = sortedRoutes.find((r) => {
      if (r.path === '/') {
        // Special handling for root route which redirects to /dashboard
        return path === '/' || path.startsWith('/dashboard')
      }
      return path.startsWith(r.path)
    })

    if (matched) {
      activePrimary.value = matched.path
    }
  },
  { immediate: true },
)

const activeSubMenu = computed(() => {
  const matched = menuRoutes.value.find((r) => r.path === activePrimary.value)
  return matched?.children || []
})

function handlePrimaryClick(path: string) {
  activePrimary.value = path
  const matched = menuRoutes.value.find((r) => r.path === path)

  // If the primary item has children, we might want to automatically navigate to the first child
  // if we aren't already on a child of this primary item.
  // However, usually we just show the secondary sidebar and let user choose.
  // But if the user clicks the icon, it's nice to go to the redirect target or first child.
  if (matched?.redirect) {
    router.push(matched.redirect as string)
  } else if (matched?.children && matched.children.length > 0) {
    // Construct path: if matched.path is '/' and child is 'dashboard', result is '/dashboard'
    // if matched.path is '/products' and child is 'list', result is '/products/list'
    const childPath = matched.children[0]?.path
    const target = matched.path === '/' ? `/${childPath}` : `${matched.path}/${childPath}`
    router.push(target)
  }
}

function resolvePath(basePath: string, childPath: string) {
  if (basePath === '/') return `/${childPath}`
  return `${basePath}/${childPath}`
}
</script>

<template>
  <div class="flex h-full transition-all duration-300 z-30">
    <!-- Single Sidebar (Accordion Mode) -->
    <div
      v-if="settingsStore.layoutMode === 'single'"
      class="flex flex-col transition-all duration-300 shadow-xl z-20"
      :class="[settingsStore.sidebarCollapsed ? 'w-16' : 'w-56', sidebarStyleClasses]"
    >
      <!-- Logo -->
      <div
        class="flex h-16 items-center px-4"
        :class="settingsStore.sidebarCollapsed ? 'justify-center' : 'justify-start gap-3'"
      >
        <div
          class="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary-600 shadow-lg"
        >
          <Icon icon="mdi:store" class="h-5 w-5 text-white" />
        </div>
        <span
          v-if="!settingsStore.sidebarCollapsed"
          class="text-lg font-bold tracking-tight truncate"
          :class="settingsStore.menuStyle === 'white' ? 'text-slate-800' : 'text-white'"
        >
          Vue Admin
        </span>
      </div>

      <!-- Menu Items -->
      <div class="flex-1 overflow-y-auto overflow-x-visible py-4 no-scrollbar">
        <sidebar-item
          v-for="route in menuRoutes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
        />
      </div>

      <!-- Bottom Actions -->
      <div
        class="border-t p-4 flex"
        :class="[
          settingsStore.sidebarCollapsed
            ? 'flex-col gap-4 items-center'
            : 'justify-between items-center',
          settingsStore.menuStyle === 'white'
            ? 'border-gray-100'
            : settingsStore.menuStyle === 'klein'
              ? 'border-blue-800/50'
              : settingsStore.menuStyle === 'fantasy'
                ? 'border-purple-800/30'
                : 'border-slate-800',
        ]"
      >
        <button
          @click="settingsStore.toggleSettingsDrawer"
          class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
          :class="bottomActionClasses"
        >
          <Icon icon="mdi:cog" class="h-5 w-5" />
        </button>
        <button
          class="flex h-8 w-8 items-center justify-center rounded-full transition-colors overflow-hidden border-2"
          :class="bottomActionClasses"
        >
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="User" />
        </button>
      </div>
    </div>

    <!-- Double Sidebar (Default Mode) -->
    <template v-else>
      <!-- Primary Sidebar -->
      <div class="flex w-16 flex-col items-center py-4 shadow-xl z-20" :class="sidebarStyleClasses">
        <!-- Logo -->
        <div
          class="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-primary to-primary-600 shadow-lg"
        >
          <Icon icon="mdi:store" class="h-6 w-6 text-white" />
        </div>

        <!-- Menu Items -->
        <div class="flex w-full flex-1 flex-col gap-3 px-2 overflow-y-auto no-scrollbar">
          <button
            v-for="item in menuRoutes"
            :key="item.path"
            @click="handlePrimaryClick(item.path)"
            class="group relative flex flex-col items-center justify-center rounded-lg py-2 transition-all duration-200"
            :class="primaryItemClasses(activePrimary === item.path)"
          >
            <Icon
              :icon="(item.meta?.icon as string) || 'mdi:circle'"
              class="h-5 w-5 mb-1 transition-transform group-hover:scale-110"
            />
            <span class="text-[9px] font-medium tracking-wide">{{ item.meta?.title }}</span>

            <!-- Active Indicator -->
            <div
              v-if="activePrimary === item.path"
              class="absolute -right-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-l-full bg-white opacity-0 transition-opacity"
            ></div>
          </button>
        </div>

        <!-- Bottom Actions -->
        <div class="mt-auto flex flex-col gap-3">
          <button
            @click="settingsStore.toggleSettingsDrawer"
            class="flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            :class="bottomActionClasses"
          >
            <Icon icon="mdi:cog" class="h-4 w-4" />
          </button>
          <button
            class="flex h-8 w-8 items-center justify-center rounded-full transition-colors overflow-hidden border-2"
            :class="bottomActionClasses"
          >
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="User" />
          </button>
        </div>
      </div>

      <!-- Secondary Sidebar -->
      <div
        v-if="activeSubMenu.length > 0"
        class="flex w-56 flex-col border-r border-gray-100 bg-white dark:border-gray-800 dark:bg-slate-950 transition-all duration-300 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] z-10"
      >
        <div
          class="flex h-14 items-center px-5 border-b border-dashed border-gray-100 dark:border-gray-800"
        >
          <h2 class="text-base font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            {{ menuRoutes.find((r) => r.path === activePrimary)?.meta?.title }}
          </h2>
        </div>

        <div class="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <router-link
            v-for="sub in activeSubMenu"
            :key="sub.path"
            :to="resolvePath(activePrimary, sub.path)"
            class="group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200"
            :class="{
              'bg-primary/10 text-primary dark:bg-primary/10 dark:text-primary-400':
                route.path.includes(sub.path),
              'text-slate-600 hover:bg-gray-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200':
                !route.path.includes(sub.path),
            }"
          >
            <span
              class="h-1.5 w-1.5 rounded-full transition-colors"
              :class="
                route.path.includes(sub.path)
                  ? 'bg-primary dark:bg-primary-400'
                  : 'bg-slate-300 dark:bg-slate-700 group-hover:bg-slate-400'
              "
            ></span>
            {{ sub.meta?.title }}
          </router-link>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.bg-klein-texture {
  background-color: #002fa7;
  background-image:
    radial-gradient(at 0% 0%, hsla(222, 100%, 33%, 1) 0, transparent 50%),
    radial-gradient(at 100% 100%, hsla(222, 100%, 15%, 1) 0, transparent 50%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25'%3E%3Cdefs%3E%3Cpattern id='pattern' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M0 100 C 20 0 50 0 100 100 Z M0 100 C 20 0 50 0 100 100 Z M0 100 C 20 0 50 0 100 100 Z' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3Cpath d='M0 50 Q 25 25 50 50 T 100 50' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3Cpath d='M0 25 Q 25 0 50 25 T 100 25' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3Cpath d='M0 75 Q 25 50 50 75 T 100 75' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23pattern)'/%3E%3C/svg%3E");
  background-size:
    100% 100%,
    100% 100%,
    200px 200px;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
