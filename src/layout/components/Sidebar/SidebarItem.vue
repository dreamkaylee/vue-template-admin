<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import { Icon } from '@iconify/vue'
import { computed, ref } from 'vue'
import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'

const props = defineProps<{
  item: RouteRecordRaw
  basePath: string
  isCollapsed?: boolean
}>()

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()
const isOpen = ref(false)
const showFloatingMenu = ref(false)
const floatingMenuRef = ref<HTMLElement | null>(null)
const floatingMenuTimeout = ref<number | null>(null)

const hasChildren = computed(() => {
  const showingChildren = props.item.children?.filter((item) => !item.meta?.hidden)
  return showingChildren && showingChildren.length > 0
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
  const path = resolvePath(props.item.path)
  return route.path === path || route.path.startsWith(path + '/')
})

// Auto open if active
if (isActive.value) {
  isOpen.value = true
}

const toggleOpen = () => {
  if (settingsStore.sidebarCollapsed) return
  isOpen.value = !isOpen.value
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
        class="flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white"
        :class="[
          isActive ? 'bg-primary text-white' : 'text-slate-400',
          settingsStore.sidebarCollapsed ? 'justify-center px-2' : '',
        ]"
      >
        <Icon
          :icon="(item.meta?.icon as string) || 'mdi:circle-outline'"
          class="h-5 w-5 shrink-0"
          :class="isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'"
        />
        <span v-if="!settingsStore.sidebarCollapsed" class="truncate">
          {{ item.meta?.title }}
        </span>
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
        class="group flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white"
        :class="[
          isActive ? 'text-white' : 'text-slate-400',
          settingsStore.sidebarCollapsed ? 'justify-center px-2' : '',
        ]"
      >
        <div class="flex items-center gap-3 overflow-hidden">
          <Icon
            :icon="(item.meta?.icon as string) || 'mdi:folder-outline'"
            class="h-5 w-5 shrink-0"
            :class="isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'"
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

      <!-- Floating Menu for Collapsed State -->
      <div
        v-if="settingsStore.sidebarCollapsed && showFloatingMenu"
        ref="floatingMenuRef"
        v-motion
        :initial="{ opacity: 0, scale: 0.95, x: -10 }"
        :enter="{
          opacity: 1,
          scale: 1,
          x: 0,
          transition: { type: 'spring', stiffness: 300, damping: 25 },
        }"
        class="fixed z-50 ml-2 w-48 rounded-lg bg-slate-800 py-2 shadow-xl border border-slate-700"
        :style="{ left: '64px', marginTop: '-40px' }"
        @mouseenter.stop="handleMouseEnter"
        @mouseleave.stop="handleMouseLeave"
      >
        <div
          class="mb-1 border-b border-slate-700 px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider"
        >
          {{ item.meta?.title }}
        </div>
        <div
          v-for="child in item.children"
          :key="child.path"
          @click="handleFloatingItemClick(child.path)"
          class="cursor-pointer px-4 py-2 text-sm transition-colors hover:bg-slate-700 hover:text-white"
          :class="
            route.path === resolvePath(child.path) ? 'text-primary font-medium' : 'text-slate-300'
          "
        >
          {{ child.meta?.title }}
        </div>
      </div>

      <!-- Children (Expanded State) -->
      <div v-if="isOpen && !settingsStore.sidebarCollapsed" class="bg-slate-900/50">
        <template v-for="child in item.children" :key="child.path">
          <sidebar-item :item="child" :base-path="resolvePath(item.path)" class="pl-4" />
        </template>
      </div>
    </div>
  </div>
</template>
