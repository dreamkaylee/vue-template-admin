<script setup lang="ts">
  import { useAuthStore } from '@/stores/auth'
  import { useSettingsStore } from '@/stores/settings'
  import { Icon } from '@iconify/vue'
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import Breadcrumb from './Breadcrumb/index.vue'
  import LogoutConfirm from './LogoutConfirm/index.vue'
  import TopMenu from './TopMenu/index.vue'

  const router = useRouter()
  const settingsStore = useSettingsStore()
  const authStore = useAuthStore()

  const dropdownVisible = ref(false)
  const dropdownRef = ref<HTMLElement | null>(null)
  const logoutConfirmVisible = ref(false)

  const toggleTheme = () => {
    settingsStore.toggleTheme()
  }

  const toggleDropdown = () => {
    dropdownVisible.value = !dropdownVisible.value
  }

  const closeDropdown = (e: MouseEvent) => {
    if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
      dropdownVisible.value = false
    }
  }

  const handleLogout = () => {
    dropdownVisible.value = false
    logoutConfirmVisible.value = true
  }

  const confirmLogout = () => {
    logoutConfirmVisible.value = false
    authStore.logout()
    router.push('/login')
  }

  const cancelLogout = () => {
    logoutConfirmVisible.value = false
  }

  onMounted(() => {
    document.addEventListener('click', closeDropdown)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', closeDropdown)
  })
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

      <!-- User Profile Dropdown -->
      <div ref="dropdownRef" class="relative ml-1">
        <div
          @click="toggleDropdown"
          class="flex items-center gap-2 cursor-pointer rounded-full border border-neutral-100 bg-white py-0.5 pl-0.5 pr-3 shadow-sm hover:shadow-md dark:border-neutral-700 dark:bg-neutral-800 transition-all"
        >
          <img
            :src="authStore.userInfo.avatar"
            alt="User"
            class="h-7 w-7 rounded-full bg-primary/10"
          />
          <div class="hidden md:block">
            <div class="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
              {{ authStore.userInfo.nickname }}
            </div>
            <div class="text-[9px] text-neutral-400 leading-none">
              {{ authStore.userInfo.roles.join(', ') }}
            </div>
          </div>
          <Icon
            icon="mdi:chevron-down"
            class="h-3 w-3 text-neutral-400 transition-transform duration-200"
            :class="{ 'rotate-180': dropdownVisible }"
          />
        </div>

        <!-- Dropdown Menu -->
        <Transition name="dropdown">
          <div
            v-if="dropdownVisible"
            class="absolute right-0 top-full mt-2 w-56 rounded-xl bg-white/95 p-1.5 shadow-xl shadow-neutral-200/50 ring-1 ring-neutral-900/5 backdrop-blur-lg dark:bg-neutral-800/95 dark:shadow-neutral-900/50 dark:ring-neutral-700/50 border border-white/20 dark:border-neutral-700 z-50"
          >
            <!-- User Info Header -->
            <div class="flex items-center gap-3 px-3 py-2.5 mb-1">
              <img
                :src="authStore.userInfo.avatar"
                alt="User"
                class="h-10 w-10 rounded-full bg-primary/10 ring-2 ring-primary/20"
              />
              <div class="flex-1 min-w-0">
                <div class="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate">
                  {{ authStore.userInfo.nickname }}
                </div>
                <div class="text-xs text-neutral-400 truncate">
                  {{ authStore.userInfo.email }}
                </div>
              </div>
            </div>

            <div class="my-1 h-px w-full bg-neutral-100 dark:bg-neutral-700/50"></div>

            <!-- Menu Items -->
            <div class="py-1">
              <div
                class="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-600 transition-all hover:bg-primary/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-primary/10 dark:hover:text-primary-400 cursor-pointer"
              >
                <Icon
                  icon="mdi:account-outline"
                  class="h-4 w-4 opacity-70 group-hover:opacity-100"
                />
                <span>个人中心</span>
              </div>
              <div
                class="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-600 transition-all hover:bg-primary/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-primary/10 dark:hover:text-primary-400 cursor-pointer"
              >
                <Icon icon="mdi:cog-outline" class="h-4 w-4 opacity-70 group-hover:opacity-100" />
                <span>系统设置</span>
              </div>
            </div>

            <div class="my-1 h-px w-full bg-neutral-100 dark:bg-neutral-700/50"></div>

            <!-- Logout -->
            <div class="py-1">
              <div
                @click="handleLogout"
                class="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 transition-all hover:bg-red-50 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-950/30 dark:hover:text-red-300 cursor-pointer"
              >
                <Icon icon="mdi:logout" class="h-4 w-4 opacity-70 group-hover:opacity-100" />
                <span>退出登录</span>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>

  <LogoutConfirm :visible="logoutConfirmVisible" @confirm="confirmLogout" @cancel="cancelLogout" />
</template>

<style scoped>
  .dropdown-enter-active {
    animation: dropdownFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    transform-origin: top right;
  }

  .dropdown-leave-active {
    animation: dropdownFadeOut 0.1s ease-in forwards;
    transform-origin: top right;
  }

  @keyframes dropdownFadeIn {
    from {
      opacity: 0;
      transform: translateY(-6px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes dropdownFadeOut {
    from {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    to {
      opacity: 0;
      transform: translateY(-6px) scale(0.96);
    }
  }
</style>
