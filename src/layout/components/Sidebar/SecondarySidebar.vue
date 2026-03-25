<script setup lang="ts">
  import { useSettingsStore } from '@/stores/settings'
  import { Icon } from '@iconify/vue'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'

  const props = defineProps<{
    activeSubMenu: RouteRecordRaw[]
    activePrimaryTitle?: string
    activePrimaryIcon?: string
    basePath: string
  }>()

  const route = useRoute()
  const router = useRouter()
  const settingsStore = useSettingsStore()

  const expandedGroups = ref<Set<string>>(new Set())

  const resolvePath = (parentPath: string, childPath: string) => {
    if (childPath.startsWith('/')) return childPath
    if (parentPath === '/') return `/${childPath}`
    return `${parentPath}/${childPath}`
  }

  const fullBasePath = computed(() => props.basePath)

  const isRouteActive = (fullPath: string) => {
    return route.path === fullPath || route.path.startsWith(fullPath + '/')
  }

  const isLeafActive = (parentPath: string, childPath: string) => {
    const fullPath = resolvePath(parentPath, childPath)
    return route.path === fullPath
  }

  const hasChildren = (item: RouteRecordRaw) => {
    const visibleChildren = item.children?.filter((c: RouteRecordRaw) => !c.meta?.hidden)
    return visibleChildren && visibleChildren.length > 0
  }

  const isGroupActive = (item: RouteRecordRaw) => {
    const fullPath = resolvePath(fullBasePath.value, item.path)
    return isRouteActive(fullPath)
  }

  // Default expand all groups
  watch(
    () => props.activeSubMenu,
    (subs) => {
      for (const sub of subs) {
        if (sub.meta?.hidden) continue
        if (hasChildren(sub)) {
          expandedGroups.value.add(sub.path)
          // Also expand 3rd-level groups
          for (const child of sub.children ?? []) {
            if (!child.meta?.hidden && hasChildren(child)) {
              expandedGroups.value.add(sub.path + '/' + child.path)
            }
          }
        }
      }
      expandedGroups.value = new Set(expandedGroups.value)
    },
    { immediate: true }
  )

  const toggleGroup = (path: string) => {
    if (expandedGroups.value.has(path)) {
      expandedGroups.value.delete(path)
    } else {
      expandedGroups.value.add(path)
    }
    // Force reactivity
    expandedGroups.value = new Set(expandedGroups.value)
  }

  const handleLeafClick = (parentPath: string, childPath: string) => {
    const fullPath = resolvePath(parentPath, childPath)
    router.push(fullPath)
  }

  const handleGroupHeaderClick = (item: RouteRecordRaw) => {
    if (!hasChildren(item)) {
      const fullPath = resolvePath(fullBasePath.value, item.path)
      router.push(fullPath)
      return
    }
    toggleGroup(item.path)

    // If not expanded, navigate to first child or redirect
    if (!expandedGroups.value.has(item.path)) {
      if (item.redirect) {
        router.push(item.redirect as string)
      } else if (item.children && item.children.length > 0) {
        const firstVisible = item.children.find((c: RouteRecordRaw) => !c.meta?.hidden)
        if (firstVisible) {
          const fullPath = resolvePath(fullBasePath.value, item.path)
          const childPath = resolvePath(fullPath, firstVisible.path)
          router.push(childPath)
        }
      }
    }
  }

  // Style classes
  const sidebarClasses = computed(() => {
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'bg-white border-neutral-200'
      case 'klein':
        return 'bg-[#002FA7]/5 border-blue-200/50'
      case 'fantasy':
        return 'bg-purple-950/5 border-purple-200/50'
      case 'dark':
      default:
        return 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
    }
  })

  const headerClasses = computed(() => {
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'bg-white/80 border-neutral-100 text-neutral-800'
      case 'klein':
        return 'bg-[#002FA7]/10 border-blue-200/30 text-blue-900'
      case 'fantasy':
        return 'bg-purple-100/50 border-purple-200/30 text-purple-900'
      case 'dark':
      default:
        return 'bg-white/80 dark:bg-neutral-900/80 border-neutral-100 dark:border-neutral-800 text-neutral-800 dark:text-neutral-100'
    }
  })

  const headerIconClasses = computed(() => {
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'bg-primary/10 text-primary'
      case 'klein':
        return 'bg-blue-600/10 text-blue-600'
      case 'fantasy':
        return 'bg-purple-600/10 text-purple-600'
      case 'dark':
      default:
        return 'bg-primary/10 text-primary'
    }
  })

  const itemClasses = (isActive: boolean) => {
    if (isActive) {
      switch (settingsStore.menuStyle) {
        case 'white':
          return 'text-primary bg-primary/8 font-medium'
        case 'klein':
          return 'text-blue-700 bg-blue-50 font-medium'
        case 'fantasy':
          return 'text-purple-700 bg-purple-50 font-medium'
        case 'dark':
        default:
          return 'text-primary bg-primary/8 font-medium dark:text-primary-400 dark:bg-primary/10'
      }
    }
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
      case 'klein':
        return 'text-blue-800/70 hover:text-blue-900 hover:bg-blue-50/80'
      case 'fantasy':
        return 'text-purple-800/70 hover:text-purple-900 hover:bg-purple-50/80'
      case 'dark':
      default:
        return 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-800/80'
    }
  }

  const indicatorClasses = (isActive: boolean) => {
    if (!isActive) return 'bg-transparent'
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'bg-primary'
      case 'klein':
        return 'bg-blue-600'
      case 'fantasy':
        return 'bg-purple-600'
      case 'dark':
      default:
        return 'bg-primary'
    }
  }

  const groupToggleClasses = (isActive: boolean) => {
    if (isActive) {
      switch (settingsStore.menuStyle) {
        case 'white':
          return 'text-primary'
        case 'klein':
          return 'text-blue-700'
        case 'fantasy':
          return 'text-purple-700'
        case 'dark':
        default:
          return 'text-primary dark:text-primary-400'
      }
    }
    switch (settingsStore.menuStyle) {
      case 'white':
        return 'text-neutral-700 hover:bg-neutral-50'
      case 'klein':
        return 'text-blue-800 hover:bg-blue-50/80'
      case 'fantasy':
        return 'text-purple-800 hover:bg-purple-50/80'
      case 'dark':
      default:
        return 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/80'
    }
  }

  const chevronClasses = computed(() => {
    switch (settingsStore.menuStyle) {
      case 'klein':
        return 'text-blue-400'
      case 'fantasy':
        return 'text-purple-400'
      default:
        return 'text-neutral-400 dark:text-neutral-500'
    }
  })
</script>

<template>
  <div class="flex w-56 flex-col border-r transition-all duration-300 z-10" :class="sidebarClasses">
    <!-- Header -->
    <div
      class="flex h-14 items-center gap-3 px-4 border-b backdrop-blur-sm shrink-0"
      :class="headerClasses"
    >
      <div
        class="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
        :class="headerIconClasses"
      >
        <Icon :icon="activePrimaryIcon || 'mdi:folder-outline'" class="h-4.5 w-4.5" />
      </div>
      <div class="flex-1 min-w-0">
        <h2 class="text-sm font-semibold truncate leading-tight">
          {{ activePrimaryTitle }}
        </h2>
        <p class="text-[10px] text-neutral-400 dark:text-neutral-500 truncate mt-0.5">
          {{ activeSubMenu.filter((r: RouteRecordRaw) => !r.meta?.hidden).length }} 个功能模块
        </p>
      </div>
    </div>

    <!-- Menu Content -->
    <div class="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 no-scrollbar">
      <template v-for="sub in activeSubMenu" :key="sub.path">
        <template v-if="!sub.meta?.hidden">
          <!-- Leaf Item (no children) -->
          <div
            v-if="!hasChildren(sub)"
            @click="handleLeafClick(basePath, sub.path)"
            class="group relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] cursor-pointer transition-all duration-200"
            :class="itemClasses(isLeafActive(basePath, sub.path))"
          >
            <!-- Left Indicator -->
            <div
              class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full transition-colors duration-200"
              :class="indicatorClasses(isLeafActive(basePath, sub.path))"
            ></div>

            <Icon
              :icon="(sub.meta?.icon as string) || 'mdi:circle-outline'"
              class="h-4 w-4 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity"
            />
            <span class="truncate">{{ sub.meta?.title }}</span>
          </div>

          <!-- Group Item (has children) -->
          <div v-else class="mb-0.5">
            <div
              @click="handleGroupHeaderClick(sub)"
              class="group relative flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px] cursor-pointer transition-all duration-200"
              :class="[
                groupToggleClasses(isGroupActive(sub)),
                isGroupActive(sub) ? 'font-semibold' : ''
              ]"
            >
              <!-- Left Indicator for active group -->
              <div
                class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full transition-colors duration-200"
                :class="indicatorClasses(isGroupActive(sub))"
              ></div>

              <div class="flex items-center gap-2.5 min-w-0">
                <Icon
                  :icon="(sub.meta?.icon as string) || 'mdi:folder-outline'"
                  class="h-4 w-4 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity"
                />
                <span class="truncate">{{ sub.meta?.title }}</span>
              </div>

              <Icon
                icon="mdi:chevron-down"
                class="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
                :class="[chevronClasses, expandedGroups.has(sub.path) ? 'rotate-0' : '-rotate-90']"
              />
            </div>

            <!-- Children (Expanded) -->
            <Transition name="expand">
              <div
                v-if="expandedGroups.has(sub.path)"
                class="ml-4 pl-2 border-l border-neutral-200/60 dark:border-neutral-700/60 space-y-0.5 py-1"
              >
                <template
                  v-for="child in sub.children?.filter((c: RouteRecordRaw) => !c.meta?.hidden)"
                  :key="child.path"
                >
                  <!-- Deep Leaf -->
                  <div
                    v-if="!child.children?.filter((c: RouteRecordRaw) => !c.meta?.hidden)?.length"
                    @click="handleLeafClick(resolvePath(basePath, sub.path), child.path)"
                    class="group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12px] cursor-pointer transition-all duration-200"
                    :class="itemClasses(isLeafActive(resolvePath(basePath, sub.path), child.path))"
                  >
                    <div
                      class="absolute left-[-9px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-colors duration-200"
                      :class="
                        indicatorClasses(isLeafActive(resolvePath(basePath, sub.path), child.path))
                      "
                    ></div>
                    <span class="truncate">{{ child.meta?.title }}</span>
                  </div>

                  <!-- Deep Group (3rd level) -->
                  <div v-else>
                    <div
                      @click="toggleGroup(sub.path + '/' + child.path)"
                      class="group flex items-center justify-between rounded-md px-2.5 py-2 text-[12px] cursor-pointer transition-all duration-200"
                      :class="[
                        groupToggleClasses(
                          isLeafActive(resolvePath(basePath, sub.path), child.path)
                        ),
                        isLeafActive(resolvePath(basePath, sub.path), child.path)
                          ? 'font-semibold'
                          : ''
                      ]"
                    >
                      <span class="truncate">{{ child.meta?.title }}</span>
                      <Icon
                        icon="mdi:chevron-down"
                        class="h-3 w-3 shrink-0 transition-transform duration-200"
                        :class="[
                          chevronClasses,
                          expandedGroups.has(sub.path + '/' + child.path)
                            ? 'rotate-0'
                            : '-rotate-90'
                        ]"
                      />
                    </div>
                    <Transition name="expand">
                      <div
                        v-if="expandedGroups.has(sub.path + '/' + child.path)"
                        class="ml-2 pl-2 border-l border-neutral-200/40 dark:border-neutral-700/40 space-y-0.5 py-0.5"
                      >
                        <div
                          v-for="leaf in child.children?.filter(
                            (c: RouteRecordRaw) => !c.meta?.hidden
                          )"
                          :key="leaf.path"
                          @click="
                            handleLeafClick(
                              resolvePath(resolvePath(basePath, sub.path), child.path),
                              leaf.path
                            )
                          "
                          class="group relative flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] cursor-pointer transition-all duration-200"
                          :class="
                            itemClasses(
                              isLeafActive(
                                resolvePath(resolvePath(basePath, sub.path), child.path),
                                leaf.path
                              )
                            )
                          "
                        >
                          <div
                            class="absolute left-[-7px] top-1/2 -translate-y-1/2 w-1 h-1 rounded-full transition-colors duration-200"
                            :class="
                              indicatorClasses(
                                isLeafActive(
                                  resolvePath(resolvePath(basePath, sub.path), child.path),
                                  leaf.path
                                )
                              )
                            "
                          ></div>
                          <span class="truncate">{{ leaf.meta?.title }}</span>
                        </div>
                      </div>
                    </Transition>
                  </div>
                </template>
              </div>
            </Transition>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  .expand-enter-active {
    animation: expandIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .expand-leave-active {
    animation: expandOut 0.15s ease-in forwards;
  }

  @keyframes expandIn {
    from {
      opacity: 0;
      max-height: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      max-height: 500px;
      transform: translateY(0);
    }
  }

  @keyframes expandOut {
    from {
      opacity: 1;
      max-height: 500px;
      transform: translateY(0);
    }
    to {
      opacity: 0;
      max-height: 0;
      transform: translateY(-4px);
    }
  }
</style>
