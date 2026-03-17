<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import { Icon } from '@iconify/vue'
import Breadcrumb from './Breadcrumb/index.vue'
import TopMenu from './TopMenu/index.vue'

const settingsStore = useSettingsStore()

const toggleTheme = () => {
  settingsStore.toggleTheme()
}
</script>

<template>
  <div
    class="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-gray-100 bg-white/80 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-slate-900/80 transition-colors duration-300"
  >
    <!-- Left: Logo (Top Mode) or Breadcrumb (Other Modes) -->
    <div class="flex items-center gap-4 flex-1 h-full overflow-visible">
      <!-- Logo for Top Mode -->
      <div v-if="settingsStore.layoutMode === 'top'" class="flex items-center gap-2 mr-4 shrink-0">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary-600 shadow-lg"
        >
          <Icon icon="mdi:store" class="h-5 w-5 text-white" />
        </div>
        <span class="text-lg font-bold tracking-tight truncate text-slate-800 dark:text-slate-100">
          Vue Admin
        </span>
      </div>

      <!-- Toggle Sidebar (Single Mode) -->
      <button
        v-if="settingsStore.layoutMode === 'single'"
        @click="settingsStore.toggleSidebar"
        class="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-primary dark:text-gray-400 dark:hover:bg-slate-800 dark:hover:text-primary-400 transition-colors shrink-0"
      >
        <Icon
          :icon="
            settingsStore.sidebarCollapsed
              ? 'mdi:format-indent-increase'
              : 'mdi:format-indent-decrease'
          "
          class="h-5 w-5"
        />
      </button>

      <!-- Breadcrumb (Not Top Mode) -->
      <Breadcrumb v-if="settingsStore.layoutMode !== 'top'" />

      <!-- Top Menu (Top Mode) -->
      <TopMenu v-if="settingsStore.layoutMode === 'top'" />
    </div>

    <!-- Right: Actions -->
    <div class="flex items-center gap-2 shrink-0">
      <!-- Search -->
      <div class="relative hidden sm:block mr-2">
        <Icon
          icon="mdi:magnify"
          class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search..."
          class="h-9 w-64 rounded-full border border-gray-200 bg-gray-50 pl-9 pr-4 text-xs outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 dark:border-gray-700 dark:bg-slate-800 dark:text-gray-200 dark:focus:border-primary"
        />
      </div>
      <!-- Theme Toggle -->
      <button
        @click="toggleTheme"
        class="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary dark:text-gray-400 dark:hover:bg-slate-800 dark:hover:text-primary-400 transition-colors"
      >
        <Icon
          :icon="settingsStore.theme === 'dark' ? 'mdi:weather-sunny' : 'mdi:weather-night'"
          class="h-4 w-4"
        />
      </button>

      <!-- Settings (Top Mode Only) -->
      <button
        v-if="settingsStore.layoutMode === 'top'"
        @click="settingsStore.toggleSettingsDrawer"
        class="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary dark:text-gray-400 dark:hover:bg-slate-800 dark:hover:text-primary-400 transition-colors"
      >
        <Icon icon="mdi:cog-outline" class="h-4 w-4" />
      </button>

      <!-- Notifications -->
      <button
        class="relative flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary dark:text-gray-400 dark:hover:bg-slate-800 dark:hover:text-primary-400 transition-colors"
      >
        <Icon icon="mdi:bell-outline" class="h-4 w-4" />
        <span
          class="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900"
        ></span>
      </button>

      <!-- User Profile -->
      <div
        class="ml-1 flex items-center gap-2 cursor-pointer rounded-full border border-gray-100 bg-white py-0.5 pl-0.5 pr-3 shadow-sm hover:shadow-md dark:border-gray-700 dark:bg-slate-800 transition-all"
      >
        <img
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin"
          alt="User"
          class="h-7 w-7 rounded-full bg-primary/10"
        />
        <div class="hidden md:block">
          <div class="text-[11px] font-semibold text-gray-700 dark:text-gray-200">Admin User</div>
          <div class="text-[9px] text-gray-400 leading-none">Administrator</div>
        </div>
        <Icon icon="mdi:chevron-down" class="h-3 w-3 text-gray-400" />
      </div>
    </div>
  </div>
</template>
