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
    class="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-neutral-100 bg-white/80 px-4 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/80 transition-colors duration-300"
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
        <span
          class="text-lg font-bold tracking-tight truncate text-neutral-800 dark:text-neutral-100"
        >
          Vue Admin
        </span>
      </div>

      <!-- Toggle Sidebar (Single Mode) -->
      <button
        v-if="settingsStore.layoutMode === 'single'"
        @click="settingsStore.toggleSidebar"
        class="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-neutral-100 hover:text-primary dark:text-gray-400 dark:hover:bg-neutral-800 dark:hover:text-primary-400 transition-colors shrink-0"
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
          class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
        />
        <input
          type="text"
          placeholder="Search..."
          class="h-9 w-64 rounded-full border border-neutral-200 bg-neutral-50 pl-9 pr-4 text-xs outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:focus:border-primary"
        />
      </div>
      <!-- Theme Toggle -->
      <button
        @click="toggleTheme"
        class="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-primary dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-primary-400 transition-colors"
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
        class="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-primary dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-primary-400 transition-colors"
      >
        <Icon icon="mdi:cog-outline" class="h-4 w-4" />
      </button>

      <!-- Notifications -->
      <button
        class="relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-primary dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-primary-400 transition-colors"
      >
        <Icon icon="mdi:bell-outline" class="h-4 w-4" />
        <span
          class="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-neutral-900"
        ></span>
      </button>

      <!-- User Profile -->
      <div
        class="ml-1 flex items-center gap-2 cursor-pointer rounded-full border border-neutral-100 bg-white py-0.5 pl-0.5 pr-3 shadow-sm hover:shadow-md dark:border-neutral-700 dark:bg-neutral-800 transition-all"
      >
        <img
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin"
          alt="User"
          class="h-7 w-7 rounded-full bg-primary/10"
        />
        <div class="hidden md:block">
          <div class="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
            Admin User
          </div>
          <div class="text-[9px] text-neutral-400 leading-none">Administrator</div>
        </div>
        <Icon icon="mdi:chevron-down" class="h-3 w-3 text-neutral-400" />
      </div>
    </div>
  </div>
</template>
