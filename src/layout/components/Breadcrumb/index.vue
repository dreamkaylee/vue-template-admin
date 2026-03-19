<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import { Icon } from '@iconify/vue'
import { ref, watch } from 'vue'
import { useRoute, useRouter, type RouteLocationMatched } from 'vue-router'

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()

const levelList = ref<RouteLocationMatched[]>([])

function getBreadcrumb() {
  // only show routes with meta.title
  const matched = route.matched.filter((item) => item.meta && item.meta.title)
  const first = matched[0]

  if (first && !isDashboard(first)) {
    // Check if the current route is actually under a layout
    // We don't want to show Dashboard if it's a completely independent route
    // But for normal nested routes under Layout, it's common practice to have Home/Dashboard as root
    // matched = [
    //   { path: '/dashboard', meta: { title: 'Dashboard' } } as unknown as RouteLocationMatched,
    // ].concat(matched)
  }

  levelList.value = matched.filter(
    (item) => item.meta && item.meta.title && item.meta.breadcrumb !== false,
  )
}

function isDashboard(route: RouteLocationMatched) {
  const name = route && route.name
  if (!name) {
    return false
  }
  return name.toString().trim().toLocaleLowerCase() === 'dashboard'.toLocaleLowerCase()
}

function resolvePath(basePath: string, routePath: string) {
  if (routePath.startsWith('/')) return routePath
  if (basePath === '/') return `/${routePath}`
  // remove trailing slash from basePath if exists
  const cleanBasePath = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath
  // remove leading slash from routePath if exists
  const cleanRoutePath = routePath.startsWith('/') ? routePath.slice(1) : routePath
  return `${cleanBasePath}/${cleanRoutePath}`
}

function handleLink(item: RouteLocationMatched | { path: string; redirect?: string }) {
  const { redirect, path } = item
  if (redirect) {
    router.push(redirect as string)
    return
  }
  router.push(path)
}

watch(
  () => route.path,
  () => {
    getBreadcrumb()
  },
  {
    immediate: true,
  },
)
</script>

<template>
  <div class="flex items-center text-sm leading-none text-neutral-500 dark:text-neutral-400">
    <transition-group name="breadcrumb">
      <div
        v-for="(item, index) in levelList"
        :key="item.path"
        class="flex items-center relative"
        :class="{
          group: settingsStore.showBreadcrumb && item.children && item.children.length > 0,
        }"
      >
        <!-- Separator -->
        <span v-if="index > 0" class="mx-2 text-neutral-400">/</span>

        <!-- Current Item (Last) -->
        <span
          v-if="index === levelList.length - 1"
          class="font-medium text-neutral-700 dark:text-neutral-200 cursor-text"
        >
          {{ item.meta.title }}
        </span>

        <!-- Link Item -->
        <a
          v-else
          @click.prevent="handleLink(item)"
          class="cursor-pointer hover:text-primary transition-colors flex items-center gap-1"
        >
          {{ item.meta.title }}
          <Icon
            v-if="settingsStore.showBreadcrumb && item.children && item.children.length > 0"
            icon="mdi:chevron-down"
            class="h-3 w-3 opacity-50 group-hover:rotate-180 transition-transform"
          />
        </a>

        <!-- Dropdown Menu -->
        <div
          v-if="
            settingsStore.showBreadcrumb &&
            index !== levelList.length - 1 &&
            item.children &&
            item.children.length > 0
          "
          class="absolute left-0 top-full hidden pt-2 group-hover:block z-50 min-w-[160px]"
        >
          <div
            class="flex flex-col rounded-lg bg-white py-1 shadow-xl border border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 animate-fade-in-up"
          >
            <template v-for="child in item.children" :key="child.path">
              <router-link
                v-if="!child.meta?.hidden"
                :to="resolvePath(item.path, child.path)"
                class="flex items-center px-4 py-2 text-sm transition-colors"
                :class="
                  route.path === resolvePath(item.path, child.path)
                    ? 'text-primary font-medium bg-primary/5 dark:bg-primary/10'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800'
                "
              >
                <span>{{ child.meta?.title }}</span>
              </router-link>
            </template>
          </div>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.breadcrumb-enter-active,
.breadcrumb-leave-active {
  transition: all 0.3s;
}

.breadcrumb-enter-from,
.breadcrumb-leave-active {
  opacity: 0;
  transform: translateX(10px);
}

.breadcrumb-move {
  transition: all 0.3s;
}

.breadcrumb-leave-active {
  position: absolute;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.2s ease-out forwards;
}
</style>
