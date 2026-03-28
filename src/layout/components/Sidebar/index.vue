<script setup lang="ts">
  import { useAuthStore } from '@/stores/auth'
  import { usePermissionStore } from '@/stores/permission'
  import { useSettingsStore } from '@/stores/settings'
  import { Icon } from '@iconify/vue'
  import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import LogoutConfirm from '../LogoutConfirm/index.vue'
  import SecondarySidebar from './SecondarySidebar.vue'
  import SidebarItem from './SidebarItem.vue'

  const route = useRoute()
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const authStore = useAuthStore()
  const permissionStore = usePermissionStore()

  const activePrimary = ref('')
  const userPanelVisible = ref(false)
  const userPanelRef = ref<HTMLElement | null>(null)
  const logoutConfirmVisible = ref(false)

  // Accordion Context for Single Mode
  const currentOpenChild = ref<string>('')
  provide('accordion-context', {
    currentOpenChild,
    setOpenChild: (path: string) => {
      currentOpenChild.value = path
    }
  })

  // Filter out routes that are not menu items (from dynamic routes)
  const menuRoutes = computed(() => permissionStore.visibleMenus)

  const sidebarStyleClasses = computed(() => {
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'bg-white border-r border-neutral-200 text-neutral-700'
      case 'klein':
        return 'bg-klein-texture text-white border-r border-blue-800/50'
      case 'fantasy':
        return 'bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900 text-white border-r border-purple-800/30'
      case 'dark':
      default:
        return 'bg-neutral-900 text-white border-r border-neutral-800'
    }
  })

  const primaryItemClasses = (isActive: boolean) => {
    if (isActive) return 'bg-primary text-white shadow-md shadow-primary/50'

    switch (settingsStore.menuStyle) {
      case 'white':
        return 'text-neutral-500 hover:bg-primary/10 hover:text-primary'
      case 'klein':
        return 'text-blue-200 hover:bg-white/10 hover:text-white'
      case 'fantasy':
        return 'text-purple-200 hover:bg-white/10 hover:text-white'
      case 'dark':
      default:
        return 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100'
    }
  }

  const bottomActionClasses = computed(() => {
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'text-neutral-500 hover:bg-neutral-100 hover:text-primary border-neutral-200'
      case 'klein':
        return 'text-blue-200 hover:bg-white/10 hover:text-white border-blue-800/50 bg-white/5'
      case 'fantasy':
        return 'text-purple-200 hover:bg-white/10 hover:text-white border-purple-800/30 bg-white/5'
      case 'dark':
      default:
        return 'text-neutral-400 hover:bg-neutral-800 hover:text-white border-neutral-800 bg-neutral-800'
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
        // Ensure exact match or path followed by '/' to avoid prefix collision
        // e.g., '/users' should not match '/users-admin'
        return path === r.path || path.startsWith(r.path + '/')
      })

      if (matched) {
        activePrimary.value = matched.path
      }
    },
    { immediate: true }
  )

  const activeSubMenu = computed(() => {
    const matched = menuRoutes.value.find((r) => r.path === activePrimary.value)
    return matched?.children || []
  })

  const activePrimaryTitle = computed(() => {
    return menuRoutes.value.find((r) => r.path === activePrimary.value)?.meta?.title as string
  })

  const activePrimaryIcon = computed(() => {
    return menuRoutes.value.find((r) => r.path === activePrimary.value)?.meta?.icon as string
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

  function toggleUserPanel() {
    userPanelVisible.value = !userPanelVisible.value
  }

  function closeUserPanel(e: MouseEvent) {
    if (userPanelRef.value && !userPanelRef.value.contains(e.target as Node)) {
      userPanelVisible.value = false
    }
  }

  function handleLogout() {
    userPanelVisible.value = false
    logoutConfirmVisible.value = true
  }

  function confirmLogout() {
    logoutConfirmVisible.value = false
    authStore.logout()
    router.push('/login')
  }

  function cancelLogout() {
    logoutConfirmVisible.value = false
  }

  onMounted(() => {
    document.addEventListener('click', closeUserPanel)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', closeUserPanel)
  })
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
          :class="settingsStore.menuStyle === 'white' ? 'text-neutral-800' : 'text-white'"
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
                : 'border-neutral-800'
        ]"
      >
        <button
          @click="settingsStore.toggleSettingsDrawer"
          class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer"
          :class="bottomActionClasses"
        >
          <Icon icon="mdi:cog" class="h-5 w-5" />
        </button>
        <div ref="userPanelRef" class="relative">
          <button
            @click.stop="toggleUserPanel"
            class="flex h-8 w-8 items-center justify-center rounded-full transition-colors overflow-hidden border-2 cursor-pointer"
            :class="bottomActionClasses"
          >
            <img :src="authStore.userInfo.avatar" alt="User" />
          </button>

          <!-- Floating User Panel -->
          <Transition name="panel">
            <div
              v-if="userPanelVisible"
              class="absolute bottom-full mb-2 w-52 rounded-xl bg-white/95 p-1.5 shadow-xl shadow-neutral-200/50 ring-1 ring-neutral-900/5 backdrop-blur-lg dark:bg-neutral-800/95 dark:shadow-neutral-900/50 dark:ring-neutral-700/50 border border-white/20 dark:border-neutral-700 z-50"
              :class="settingsStore.sidebarCollapsed ? 'left-0' : 'right-0'"
            >
              <!-- User Info -->
              <div class="flex items-center gap-2.5 px-2.5 py-2 mb-1">
                <img
                  :src="authStore.userInfo.avatar"
                  alt="User"
                  class="h-9 w-9 rounded-full bg-primary/10 ring-2 ring-primary/20"
                />
                <div class="flex-1 min-w-0">
                  <div
                    class="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate"
                  >
                    {{ authStore.userInfo.nickname }}
                  </div>
                  <div class="text-[11px] text-neutral-400 truncate">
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
        <div class="flex w-full flex-1 flex-col gap-2 px-2 overflow-y-auto no-scrollbar">
          <button
            v-for="item in menuRoutes"
            :key="item.path"
            @click="handlePrimaryClick(item.path)"
            class="group relative flex flex-col items-center justify-center w-full aspect-square rounded-lg cursor-pointer transition-all duration-200"
            :class="primaryItemClasses(activePrimary === item.path)"
          >
            <Icon
              :icon="(item.meta?.icon as string) || 'mdi:circle'"
              class="h-6 w-6 transition-transform group-hover:scale-110"
            />
            <span class="text-[10px] mt-1 font-medium">{{ item.meta?.title }}</span>
          </button>
        </div>

        <!-- Bottom Actions -->
        <div class="mt-auto flex flex-col gap-3">
          <button
            @click="settingsStore.toggleSettingsDrawer"
            class="flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer"
            :class="bottomActionClasses"
          >
            <Icon icon="mdi:cog" class="h-4 w-4" />
          </button>
          <div ref="userPanelRef" class="relative">
            <button
              @click.stop="toggleUserPanel"
              class="flex h-8 w-8 items-center justify-center rounded-full transition-colors overflow-hidden border-2 cursor-pointer"
              :class="bottomActionClasses"
            >
              <img :src="authStore.userInfo.avatar" alt="User" />
            </button>

            <!-- Floating User Panel -->
            <Transition name="panel">
              <div
                v-if="userPanelVisible"
                class="absolute bottom-full left-full ml-2 w-52 rounded-xl bg-white/95 p-1.5 shadow-xl shadow-neutral-200/50 ring-1 ring-neutral-900/5 backdrop-blur-lg dark:bg-neutral-800/95 dark:shadow-neutral-900/50 dark:ring-neutral-700/50 border border-white/20 dark:border-neutral-700 z-50"
              >
                <!-- User Info -->
                <div class="flex items-center gap-2.5 px-2.5 py-2 mb-1">
                  <img
                    :src="authStore.userInfo.avatar"
                    alt="User"
                    class="h-9 w-9 rounded-full bg-primary/10 ring-2 ring-primary/20"
                  />
                  <div class="flex-1 min-w-0">
                    <div
                      class="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate"
                    >
                      {{ authStore.userInfo.nickname }}
                    </div>
                    <div class="text-[11px] text-neutral-400 truncate">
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
                    <Icon
                      icon="mdi:cog-outline"
                      class="h-4 w-4 opacity-70 group-hover:opacity-100"
                    />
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

      <!-- Secondary Sidebar -->
      <SecondarySidebar
        v-if="activeSubMenu.length > 0"
        :active-sub-menu="activeSubMenu"
        :active-primary-title="activePrimaryTitle"
        :active-primary-icon="activePrimaryIcon"
        :base-path="activePrimary"
      />
    </template>

    <LogoutConfirm
      :visible="logoutConfirmVisible"
      @confirm="confirmLogout"
      @cancel="cancelLogout"
    />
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

  .panel-enter-active {
    animation: panelFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    transform-origin: bottom center;
  }

  .panel-leave-active {
    animation: panelFadeOut 0.1s ease-in forwards;
    transform-origin: bottom center;
  }

  @keyframes panelFadeIn {
    from {
      opacity: 0;
      transform: translateY(6px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes panelFadeOut {
    from {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    to {
      opacity: 0;
      transform: translateY(6px) scale(0.96);
    }
  }
</style>
