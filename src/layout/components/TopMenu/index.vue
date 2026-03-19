<script setup lang="ts">
import { routes } from '@/router/routes'
import { Icon } from '@iconify/vue'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'

const route = useRoute()
const router = useRouter()

const menuRoutes = computed(() => routes.filter((r) => !r.meta?.hidden))
const visibleRoutes = ref<RouteRecordRaw[]>([])
const hiddenRoutes = ref<RouteRecordRaw[]>([])
const containerRef = ref<HTMLElement | null>(null)
// Store submenu position for hidden items: 'left' or 'right'
const subMenuPositions = ref<Record<string, 'left' | 'right'>>({})

// Check available space for submenu
const checkSubMenuPosition = (path: string, event: MouseEvent) => {
  const target = event.currentTarget as HTMLElement
  if (!target) return

  const rect = target.getBoundingClientRect()
  const submenuWidth = 224 // w-56 = 14rem = 224px
  const windowWidth = window.innerWidth

  // Default to right side
  // Check if there is enough space on the right: rect.right + submenuWidth < windowWidth
  if (rect.right + submenuWidth < windowWidth) {
    subMenuPositions.value[path] = 'right'
  } else {
    subMenuPositions.value[path] = 'left'
  }
}

// Calculate visible items based on container width
const calculateVisibleItems = () => {
  if (!containerRef.value) return

  const containerWidth = containerRef.value.offsetWidth
  // Approximate width per item (icon + text + padding) + extra buffer
  // This is a simplified estimation. For pixel-perfect results, we'd need to measure rendered items.
  // Assuming average item width ~120px and ellipsis menu ~60px
  const itemWidth = 140
  const ellipsisWidth = 60

  const maxItems = Math.floor((containerWidth - ellipsisWidth) / itemWidth)

  if (menuRoutes.value.length > maxItems) {
    visibleRoutes.value = menuRoutes.value.slice(0, maxItems)
    hiddenRoutes.value = menuRoutes.value.slice(maxItems)
  } else {
    visibleRoutes.value = menuRoutes.value
    hiddenRoutes.value = []
  }
}

// Re-calculate on resize
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  calculateVisibleItems()
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      calculateVisibleItems()
    })
    resizeObserver.observe(containerRef.value)
  }
})

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
  }
})

const resolvePath = (basePath: string, routePath: string) => {
  if (routePath.startsWith('/')) return routePath
  if (basePath === '/') return `/${routePath}`
  return `${basePath}/${routePath}`
}

const isActive = (item: RouteRecordRaw) => {
  const path = item.path
  if (path === '/') {
    return route.path === '/' || route.path.startsWith('/dashboard')
  }
  return route.path.startsWith(path)
}

const handleItemClick = (item: RouteRecordRaw) => {
  if (item.redirect) {
    router.push(item.redirect as string)
  } else if (item.children && item.children.length > 0) {
    const child = item.children[0]
    if (child) {
      router.push(resolvePath(item.path, child.path))
    }
  } else {
    router.push(item.path)
  }
}
</script>

<template>
  <div ref="containerRef" class="flex h-full items-center flex-1">
    <!-- Visible Items -->
    <div
      v-for="item in visibleRoutes"
      :key="item.path"
      class="group relative flex h-full items-center px-4 cursor-pointer transition-all duration-200"
      :class="
        isActive(item)
          ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20 border-b-2 border-primary'
          : 'text-neutral-600 font-normal dark:text-neutral-300 hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/10 border-b-2 border-transparent'
      "
      @click="handleItemClick(item)"
    >
      <div class="flex items-center gap-2">
        <Icon :icon="(item.meta?.icon as string) || 'mdi:circle-outline'" class="h-5 w-5" />
        <span class="text-sm whitespace-nowrap">{{ item.meta?.title }}</span>
        <Icon
          v-if="item.children?.length"
          icon="mdi:chevron-down"
          class="h-4 w-4 opacity-50 transition-transform group-hover:rotate-180"
        />
      </div>

      <!-- Level 2 Dropdown -->
      <div
        v-if="item.children?.length"
        v-show="true"
        @click.stop
        class="absolute left-0 top-full hidden w-56 flex-col rounded-b-lg bg-white py-2 shadow-xl border-t border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 group-hover:flex z-50 animate-fade-in-up"
      >
        <template v-for="child in item.children" :key="child.path">
          <div class="group/sub relative">
            <router-link
              :to="resolvePath(item.path, child.path)"
              class="flex items-center justify-between px-4 py-3 text-sm transition-colors"
              :class="
                route.path === resolvePath(item.path, child.path)
                  ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20'
                  : 'text-neutral-600 font-normal dark:text-neutral-300 group-hover/sub:text-primary group-hover/sub:bg-primary/5 dark:group-hover/sub:bg-primary/10'
              "
            >
              <span>{{ child.meta?.title }}</span>
              <Icon
                v-if="child.children?.length"
                icon="mdi:chevron-right"
                class="h-4 w-4 opacity-50"
              />
            </router-link>

            <!-- Level 3 Dropdown -->
            <div
              v-if="child.children?.length"
              class="absolute left-full top-0 hidden w-56 flex-col rounded-lg bg-white py-2 shadow-xl border border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 group-hover/sub:flex z-50 ml-1 animate-fade-in-left before:absolute before:-left-2 before:top-0 before:h-full before:w-2 before:content-['']"
            >
              <router-link
                v-for="grandChild in child.children"
                :key="grandChild.path"
                :to="resolvePath(resolvePath(item.path, child.path), grandChild.path)"
                class="block px-4 py-3 text-sm transition-colors"
                :class="
                  route.path === resolvePath(resolvePath(item.path, child.path), grandChild.path)
                    ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20'
                    : 'text-neutral-600 font-normal dark:text-neutral-300 hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/10'
                "
              >
                {{ grandChild.meta?.title }}
              </router-link>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- More Menu (...) -->
    <div
      v-if="hiddenRoutes.length > 0"
      class="group relative flex h-full items-center px-4 cursor-pointer transition-colors"
      :class="
        hiddenRoutes.some((item) => isActive(item))
          ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20 border-b-2 border-primary'
          : 'text-neutral-600 font-normal dark:text-neutral-300 hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/10 border-b-2 border-transparent'
      "
    >
      <Icon icon="mdi:dots-horizontal" class="h-6 w-6" />

      <!-- Hidden Items Dropdown -->
      <div
        class="absolute right-0 top-full hidden w-56 flex-col rounded-b-lg bg-white py-2 shadow-xl border-t border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 group-hover:flex z-50 animate-fade-in-up"
      >
        <template v-for="item in hiddenRoutes" :key="item.path">
          <div class="group/sub relative" @mouseenter="(e) => checkSubMenuPosition(item.path, e)">
            <div
              class="flex items-center justify-between px-4 py-3 text-sm cursor-pointer transition-colors"
              :class="
                isActive(item)
                  ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20'
                  : 'text-neutral-600 font-normal dark:text-neutral-300 group-hover/sub:text-primary group-hover/sub:bg-primary/5 dark:group-hover/sub:bg-primary/10'
              "
              @click="handleItemClick(item)"
            >
              <div class="flex items-center gap-2">
                <Icon :icon="(item.meta?.icon as string) || 'mdi:circle-outline'" class="h-4 w-4" />
                <span>{{ item.meta?.title }}</span>
              </div>
              <Icon
                v-if="item.children?.length"
                icon="mdi:chevron-right"
                class="h-4 w-4 opacity-50"
              />
            </div>

            <!-- Level 2 Dropdown (for hidden items) -->
            <div
              v-if="item.children?.length"
              class="absolute top-0 hidden w-56 flex-col rounded-lg bg-white py-2 shadow-xl border border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 group-hover/sub:flex z-50 transition-all duration-200 before:absolute before:top-0 before:h-full before:w-2 before:content-['']"
              :class="[
                subMenuPositions[item.path] === 'right'
                  ? 'left-full ml-1 animate-fade-in-left before:-left-2'
                  : 'right-full mr-1 animate-fade-in-right before:-right-2',
              ]"
            >
              <template v-for="child in item.children" :key="child.path">
                <div
                  class="group/deep relative"
                  @mouseenter="(e) => checkSubMenuPosition(resolvePath(item.path, child.path), e)"
                >
                  <router-link
                    :to="resolvePath(item.path, child.path)"
                    class="flex items-center justify-between px-4 py-3 text-sm transition-colors"
                    :class="
                      route.path === resolvePath(item.path, child.path)
                        ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20'
                        : 'text-neutral-600 font-normal dark:text-neutral-300 group-hover/deep:text-primary group-hover/deep:bg-primary/5 dark:group-hover/deep:bg-primary/10'
                    "
                  >
                    <span>{{ child.meta?.title }}</span>
                    <Icon
                      v-if="child.children?.length"
                      icon="mdi:chevron-right"
                      class="h-4 w-4 opacity-50"
                    />
                  </router-link>

                  <!-- Level 3 Dropdown -->
                  <div
                    v-if="child.children?.length"
                    class="absolute top-0 hidden w-56 flex-col rounded-lg bg-white py-2 shadow-xl border border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 group-hover/deep:flex z-50 transition-all duration-200 before:absolute before:top-0 before:h-full before:w-2 before:content-['']"
                    :class="[
                      subMenuPositions[resolvePath(item.path, child.path)] === 'right'
                        ? 'left-full ml-1 animate-fade-in-left before:-left-2'
                        : 'right-full mr-1 animate-fade-in-right before:-right-2',
                    ]"
                  >
                    <router-link
                      v-for="grandChild in child.children"
                      :key="grandChild.path"
                      :to="resolvePath(resolvePath(item.path, child.path), grandChild.path)"
                      class="block px-4 py-3 text-sm transition-colors"
                      :class="
                        route.path ===
                        resolvePath(resolvePath(item.path, child.path), grandChild.path)
                          ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20'
                          : 'text-neutral-600 font-normal dark:text-neutral-300 hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/10'
                      "
                    >
                      {{ grandChild.meta?.title }}
                    </router-link>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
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

@keyframes fadeInLeft {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.2s ease-out forwards;
}

.animate-fade-in-left {
  animation: fadeInLeft 0.2s ease-out forwards;
}

.animate-fade-in-right {
  animation: fadeInRight 0.2s ease-out forwards;
}
</style>
