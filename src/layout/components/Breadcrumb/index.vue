<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter, type RouteLocationMatched } from 'vue-router'

const route = useRoute()
const router = useRouter()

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

function handleLink(item: RouteLocationMatched) {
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
  <div class="flex items-center text-sm leading-none text-gray-500 dark:text-gray-400">
    <transition-group name="breadcrumb">
      <div v-for="(item, index) in levelList" :key="item.path" class="flex items-center">
        <!-- Separator -->
        <span v-if="index > 0" class="mx-2 text-gray-400">/</span>

        <!-- Current Item (Last) -->
        <span
          v-if="index === levelList.length - 1"
          class="font-medium text-gray-700 dark:text-gray-200 cursor-text"
        >
          {{ item.meta.title }}
        </span>

        <!-- Link Item -->
        <a
          v-else
          @click.prevent="handleLink(item)"
          class="cursor-pointer hover:text-primary transition-colors"
        >
          {{ item.meta.title }}
        </a>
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
</style>
