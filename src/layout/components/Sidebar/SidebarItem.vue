<script setup lang="ts">
  import { useSettingsStore } from '@/stores/settings'
  import { Icon } from '@iconify/vue'
  import { computed, inject, provide, ref, watch, type Ref } from 'vue'
  import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'

  const props = defineProps<{
    item: RouteRecordRaw
    basePath: string
    isCollapsed?: boolean
    level?: number
  }>()

  const currentLevel = computed(() => props.level || 0)

  const route = useRoute()
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const isOpen = ref(false)
  const showFloatingMenu = ref(false)
  const floatingMenuTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

  // Accordion Context
  const parentAccordion = inject<{
    currentOpenChild: Ref<string>
    setOpenChild: (path: string) => void
  } | null>('accordion-context', null)

  const myOpenChild = ref<string>('')
  provide('accordion-context', {
    currentOpenChild: myOpenChild,
    setOpenChild: (path: string) => {
      myOpenChild.value = path
    }
  })

  const hasChildren = computed(() => {
    const showingChildren = props.item.children?.filter((item) => !item.meta?.hidden)
    return showingChildren && showingChildren.length > 0
  })

  // Module-level lookup maps to replace 5 switch/case blocks with explicit lookups
  const TEXT_CLASS_MAP: Record<string, { active: string; inactive: string }> = {
    white: {
      active: 'text-primary font-semibold',
      inactive: 'text-neutral-600 hover:text-primary'
    },
    klein: { active: 'text-white font-semibold', inactive: 'text-blue-200 hover:text-white' },
    fantasy: { active: 'text-white font-semibold', inactive: 'text-purple-200 hover:text-white' },
    dark: { active: 'text-white font-semibold', inactive: 'text-neutral-400 hover:text-white' },
    default: { active: 'text-white font-semibold', inactive: 'text-neutral-400 hover:text-white' }
  }

  const textClasses = computed(() => {
    const style = settingsStore.menuStyle
    const map = TEXT_CLASS_MAP[style] || TEXT_CLASS_MAP.default
    return isActive.value ? map!.active : map!.inactive
  })

  const HOVER_BG_MAP: Record<string, { active: string; inactive: string }> = {
    white: { active: 'bg-primary/10 text-primary', inactive: 'group-hover:bg-primary/5' },
    klein: {
      active: 'bg-primary/80 shadow-md shadow-primary/20',
      inactive: 'group-hover:bg-white/10'
    },
    fantasy: {
      active: 'bg-primary/80 shadow-md shadow-primary/20',
      inactive: 'group-hover:bg-white/10'
    },
    dark: {
      active: 'bg-primary/80 shadow-md shadow-primary/20',
      inactive: 'group-hover:bg-primary/10'
    },
    default: {
      active: 'bg-primary/80 shadow-md shadow-primary/20',
      inactive: 'group-hover:bg-primary/10'
    }
  }

  const hoverBgClasses = computed(() => {
    const style = settingsStore.menuStyle
    const map = HOVER_BG_MAP[style] || HOVER_BG_MAP.default
    return isActive.value ? map!.active : map!.inactive
  })

  const ICON_CLASS_MAP: Record<string, { active: string; inactive: string }> = {
    white: { active: 'text-primary', inactive: 'text-neutral-400 group-hover:text-primary' },
    klein: { active: 'text-white', inactive: 'text-blue-300 group-hover:text-white' },
    fantasy: { active: 'text-white', inactive: 'text-purple-300 group-hover:text-white' },
    dark: { active: 'text-white', inactive: 'text-neutral-500 group-hover:text-white' },
    default: { active: 'text-white', inactive: 'text-neutral-500 group-hover:text-white' }
  }

  const iconClasses = computed(() => {
    const style = settingsStore.menuStyle
    const map = ICON_CLASS_MAP[style] || ICON_CLASS_MAP.default
    return isActive.value ? map!.active : map!.inactive
  })

  const WRAPPER_CLASS_MAP: Record<string, string> = {
    white: 'bg-white border-neutral-100 shadow-xl',
    klein: 'bg-[#002FA7] border-blue-800/50 shadow-xl',
    fantasy: 'bg-neutral-900 border-purple-800/30 shadow-xl',
    dark: 'bg-neutral-800 border-neutral-700 shadow-xl',
    default: 'bg-neutral-800 border-neutral-700 shadow-xl'
  }

  const floatingMenuClasses = computed(() => {
    const style = settingsStore.menuStyle
    return WRAPPER_CLASS_MAP[style] ?? WRAPPER_CLASS_MAP.default
  })

  const FLOATING_TITLE_MAP: Record<string, string> = {
    white: 'border-neutral-100 text-neutral-500',
    klein: 'border-blue-800/50 text-blue-200',
    fantasy: 'border-purple-800/30 text-purple-200',
    dark: 'border-neutral-700 text-neutral-400',
    default: 'border-neutral-700 text-neutral-400'
  }

  const floatingTitleClasses = computed(() => {
    const style = settingsStore.menuStyle
    return FLOATING_TITLE_MAP[style] ?? FLOATING_TITLE_MAP.default
  })

  const resolvePath = (routePath: string) => {
    // If routePath is absolute (starts with /), use it directly
    if (routePath.startsWith('/')) {
      return routePath
    }
    // Otherwise append to basePath
    if (props.basePath === '/') return `/${routePath}`
    return `${props.basePath}/${routePath}`
  }

  const isActive = computed(() => {
    const fullPath = resolvePath(props.item.path)

    // 1. Exact match
    if (route.path === fullPath) return true

    // 2. Starts with path/ (but exclude root '/')
    if (fullPath !== '/' && route.path.startsWith(fullPath + '/')) return true

    // 3. Special handling for root path '/'
    if (fullPath === '/') {
      // Check if current route is a child of this root item
      if (props.item.children) {
        return props.item.children.some((child) => {
          const childFullPath = resolvePath(child.path)
          return route.path === childFullPath || route.path.startsWith(childFullPath + '/')
        })
      }
    }

    return false
  })

  // Auto open if active
  watch(
    () => [isActive.value, settingsStore.sidebarCollapsed],
    ([active, collapsed]) => {
      if (active && !collapsed) {
        isOpen.value = true
        if (settingsStore.sidebarAccordion && parentAccordion) {
          parentAccordion.setOpenChild(resolvePath(props.item.path))
        }
      }
    },
    { immediate: true }
  )

  // Watch parent accordion state to close siblings
  if (parentAccordion) {
    watch(
      () => parentAccordion.currentOpenChild.value,
      (newPath) => {
        const myPath = resolvePath(props.item.path)
        if (settingsStore.sidebarAccordion && newPath !== myPath && isOpen.value) {
          isOpen.value = false
        }
      }
    )
  }

  const toggleOpen = () => {
    if (settingsStore.sidebarCollapsed) return
    isOpen.value = !isOpen.value

    if (isOpen.value && settingsStore.sidebarAccordion && parentAccordion) {
      parentAccordion.setOpenChild(resolvePath(props.item.path))
    }
  }

  const handleMouseEnter = () => {
    if (!settingsStore.sidebarCollapsed || !hasChildren.value) return
    if (floatingMenuTimeout.value) {
      clearTimeout(floatingMenuTimeout.value)
      floatingMenuTimeout.value = null
    }
    showFloatingMenu.value = true
  }

  const handleMouseLeave = () => {
    if (!settingsStore.sidebarCollapsed || !hasChildren.value) return
    floatingMenuTimeout.value = window.setTimeout(() => {
      showFloatingMenu.value = false
    }, 100)
  }

  const handleFloatingItemClick = (path: string) => {
    showFloatingMenu.value = false
    const fullPath = resolvePath(path)
    router.push(fullPath)
  }
</script>

<template>
  <div v-if="!item.meta?.hidden">
    <!-- Single Item -->
    <template v-if="!hasChildren">
      <router-link
        :to="resolvePath(item.path)"
        class="group relative flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-200"
        :class="[textClasses, settingsStore.sidebarCollapsed ? 'justify-center px-2' : '']"
      >
        <!-- Background Layer -->
        <div
          class="absolute inset-0 mx-2 rounded-lg transition-colors"
          :class="hoverBgClasses"
        ></div>

        <!-- Content Layer -->
        <div
          class="relative flex items-center gap-3 z-10 w-full"
          :class="settingsStore.sidebarCollapsed ? 'justify-center' : ''"
          :style="{ paddingLeft: settingsStore.sidebarCollapsed ? '0' : `${currentLevel * 16}px` }"
        >
          <Icon
            :icon="(item.meta?.icon as string) || 'mdi:circle-outline'"
            class="h-5 w-5 shrink-0"
            :class="iconClasses"
          />
          <span v-if="!settingsStore.sidebarCollapsed" class="truncate">
            {{ item.meta?.title }}
          </span>
        </div>
      </router-link>
    </template>

    <!-- Parent Item -->
    <div
      v-else
      class="relative"
      @mouseenter.stop="handleMouseEnter"
      @mouseleave.stop="handleMouseLeave"
    >
      <div
        @click="toggleOpen"
        class="group relative flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium transition-all duration-200"
        :class="[textClasses, settingsStore.sidebarCollapsed ? 'justify-center px-2' : '']"
      >
        <!-- Background Layer -->
        <div
          class="absolute inset-0 mx-2 rounded-lg transition-colors"
          :class="
            isActive && settingsStore.sidebarCollapsed
              ? settingsStore.menuStyle === 'white'
                ? 'bg-primary/10'
                : 'bg-primary/80 shadow-md shadow-primary/20'
              : settingsStore.menuStyle === 'white'
                ? 'group-hover:bg-primary/5'
                : settingsStore.menuStyle === 'dark'
                  ? 'group-hover:bg-primary/10'
                  : 'group-hover:bg-white/10'
          "
        ></div>

        <!-- Content Layer -->
        <div
          class="relative flex items-center justify-between z-10 w-full"
          :style="{ paddingLeft: settingsStore.sidebarCollapsed ? '0' : `${currentLevel * 16}px` }"
        >
          <div
            class="flex items-center gap-3 overflow-hidden"
            :class="settingsStore.sidebarCollapsed ? 'justify-center w-full' : ''"
          >
            <Icon
              :icon="(item.meta?.icon as string) || 'mdi:folder-outline'"
              class="h-5 w-5 shrink-0"
              :class="iconClasses"
            />
            <span v-if="!settingsStore.sidebarCollapsed" class="truncate">
              {{ item.meta?.title }}
            </span>
          </div>

          <Icon
            v-if="!settingsStore.sidebarCollapsed"
            icon="mdi:chevron-down"
            class="h-4 w-4 transition-transform duration-200"
            :class="isOpen ? 'rotate-180' : ''"
          />
        </div>
      </div>

      <!-- Floating Menu for Collapsed State -->
      <div
        v-if="settingsStore.sidebarCollapsed && showFloatingMenu"
        class="fixed z-50 ml-2 w-48 rounded-lg py-2 border animate-float-in"
        :class="floatingMenuClasses"
        :style="{ left: '64px', marginTop: '-40px' }"
        @mouseenter.stop="handleMouseEnter"
        @mouseleave.stop="handleMouseLeave"
      >
        <div
          class="mb-1 border-b px-4 py-2 text-xs font-bold uppercase tracking-wider"
          :class="floatingTitleClasses"
        >
          {{ item.meta?.title }}
        </div>
        <div
          v-for="child in item.children"
          :key="child.path"
          @click="handleFloatingItemClick(child.path)"
          class="group relative flex items-center gap-3 px-4 py-2 text-sm transition-all duration-200 cursor-pointer"
          :class="[
            route.path === resolvePath(child.path)
              ? settingsStore.menuStyle === 'white'
                ? 'text-primary font-semibold'
                : 'text-white font-semibold'
              : settingsStore.menuStyle === 'white'
                ? 'text-neutral-600 hover:text-primary'
                : 'text-neutral-300 hover:text-white'
          ]"
        >
          <!-- Background Layer -->
          <div
            class="absolute inset-0 mx-2 rounded-lg transition-colors"
            :class="
              route.path === resolvePath(child.path)
                ? settingsStore.menuStyle === 'white'
                  ? 'bg-primary/10 text-primary'
                  : 'bg-primary/80 shadow-md shadow-primary/20'
                : settingsStore.menuStyle === 'white'
                  ? 'group-hover:bg-primary/5'
                  : settingsStore.menuStyle === 'dark'
                    ? 'group-hover:bg-primary/10'
                    : 'group-hover:bg-white/10'
            "
          ></div>

          <!-- Content Layer -->
          <div class="relative z-10 w-full truncate">
            {{ child.meta?.title }}
          </div>
        </div>
      </div>

      <!-- Children (Expanded State) -->
      <div
        class="grid transition-all duration-300 ease-in-out"
        :style="{ gridTemplateRows: isOpen && !settingsStore.sidebarCollapsed ? '1fr' : '0fr' }"
      >
        <div class="overflow-hidden">
          <template v-for="child in item.children" :key="child.path">
            <sidebar-item
              :item="child"
              :base-path="resolvePath(item.path)"
              :level="currentLevel + 1"
            />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  @keyframes floatIn {
    from {
      opacity: 0;
      transform: scale(0.95) translateX(-10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateX(0);
    }
  }

  .animate-float-in {
    animation: floatIn 0.2s ease-out forwards;
  }
</style>
