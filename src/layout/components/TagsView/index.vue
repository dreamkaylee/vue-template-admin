<script setup lang="ts">
  import { useSettingsStore } from '@/stores/settings'
  import { useTagsViewStore, type TagView } from '@/stores/tagsView'
  import { Icon } from '@iconify/vue'
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
  import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'

  const route = useRoute()
  const router = useRouter()
  const tagsViewStore = useTagsViewStore()
  const settingsStore = useSettingsStore()

  const visible = ref(false)
  // Persist timer reference to ensure cleanup on unmount
  const scrollTimeout = ref<ReturnType<typeof setTimeout> | null>(null)
  const top = ref(0)
  const left = ref(0)
  const selectedTag = ref<TagView>()
  const scrollContainer = useTemplateRef<HTMLElement>('scrollContainer')

  const visitedViews = computed(() => tagsViewStore.visitedViews)
  const routes = computed(() => router.options.routes)

  const hasLeftTags = computed(() => {
    if (!selectedTag.value || !visitedViews.value.length) return false
    const index = visitedViews.value.findIndex((v) => v.path === selectedTag.value?.path)
    if (index <= 0) return false

    // Check if there are any non-affix tags to the left
    return visitedViews.value.slice(0, index).some((v) => !isAffix(v))
  })

  const hasRightTags = computed(() => {
    if (!selectedTag.value || !visitedViews.value.length) return false
    const index = visitedViews.value.findIndex((v) => v.path === selectedTag.value?.path)
    if (index === -1 || index >= visitedViews.value.length - 1) return false

    // Check if there are any non-affix tags to the right
    return visitedViews.value.slice(index + 1).some((v) => !isAffix(v))
  })

  const hasOthersTags = computed(() => {
    if (!selectedTag.value || !visitedViews.value.length) return false

    // Check if there are any non-affix tags other than the selected one
    return visitedViews.value.some((v) => v.path !== selectedTag.value?.path && !isAffix(v))
  })

  // Scroll Logic
  const handleScroll = (e: WheelEvent) => {
    const eventDelta = e.deltaY || -e.deltaX
    if (scrollContainer.value) {
      scrollContainer.value.scrollLeft = scrollContainer.value.scrollLeft + eventDelta / 4
    }
  }

  const scrollLeftRight = (direction: 'left' | 'right') => {
    if (scrollContainer.value) {
      const scrollAmount = 300
      if (direction === 'left') {
        scrollContainer.value.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
      } else {
        scrollContainer.value.scrollBy({ left: scrollAmount, behavior: 'smooth' })
      }
    }
  }

  // Watch Route
  watch(
    () => route.path,
    () => {
      if (settingsStore.showTagsView) {
        addTags()
        moveToCurrentTag()
      }
    },
    { immediate: true }
  )

  watch(visible, (value) => {
    if (value) {
      document.body.addEventListener('click', closeMenu)
    } else {
      document.body.removeEventListener('click', closeMenu)
    }
  })

  watch(
    () => settingsStore.showTagsView,
    (value) => {
      if (value) {
        addTags()
        moveToCurrentTag()
      } else {
        tagsViewStore.delAllVisitedViews()
      }
    }
  )

  // Cleanup on unmount: timer and menu listener
  onBeforeUnmount(() => {
    if (scrollTimeout.value) {
      clearTimeout(scrollTimeout.value)
      scrollTimeout.value = null
    }
    document.body.removeEventListener('click', closeMenu)
  })

  function isActive(tag: TagView) {
    return tag.path === route.path
  }

  function isAffix(tag: TagView) {
    return tag.meta && tag.meta.affix
  }

  function resolvePath(basePath: string, routePath: string) {
    if (routePath.startsWith('/')) {
      return routePath
    }
    if (basePath.endsWith('/')) {
      return basePath + routePath
    }
    return routePath === '' ? basePath : basePath + '/' + routePath
  }

  function filterAffixTags(routes: readonly RouteRecordRaw[], basePath = '/') {
    let tags: TagView[] = []
    routes.forEach((route) => {
      const tagPath = resolvePath(basePath, route.path)
      if (route.meta && route.meta.affix) {
        tags.push({
          fullPath: tagPath,
          path: tagPath,
          name: route.name,
          meta: { ...route.meta }
        })
      }
      if (route.children) {
        const tempTags = filterAffixTags(route.children, tagPath)
        if (tempTags.length >= 1) {
          tags = [...tags, ...tempTags]
        }
      }
    })
    return tags
  }

  const affixTags = computed(() => filterAffixTags(routes.value))

  function initTags() {
    const tags = affixTags.value
    for (const tag of tags) {
      if (tag.name) {
        tagsViewStore.addVisitedView(tag)
      }
    }
  }

  function addTags() {
    if (!settingsStore.showTagsView) return false
    const { name } = route
    if (name) {
      tagsViewStore.addView(route)
      // When a new tag is added (which is always pushed to the end now since it's not an affix tag)
      // Or if it's an affix tag added during init, it's fine.
      // The sorting logic is now handled in the store, keeping affixes at the front.
    }
    return false
  }

  function moveToCurrentTag() {
    nextTick(() => {
      const activeTag = scrollContainer.value?.querySelector('.active-tag') as HTMLElement
      if (activeTag && scrollContainer.value) {
        const container = scrollContainer.value
        const { left: tagLeft, width: tagWidth } = activeTag.getBoundingClientRect()
        const { left: containerLeft, width: containerWidth } = container.getBoundingClientRect()

        // Calculate relative position
        const relativeLeft = tagLeft - containerLeft

        if (relativeLeft < 0) {
          // Tag is to the left of visible area
          container.scrollLeft += relativeLeft
        } else if (relativeLeft + tagWidth > containerWidth) {
          // Tag is to the right of visible area
          container.scrollLeft += relativeLeft + tagWidth - containerWidth
        }
      }
    })
  }

  function refreshSelectedTag(view: TagView) {
    tagsViewStore.delCachedView(view)
    const { fullPath } = view
    nextTick(() => {
      router.replace({
        path: '/redirect' + fullPath
      })
    })
  }

  function closeSelectedTag(view: TagView) {
    const { visitedViews } = tagsViewStore.delView(view)
    if (isActive(view)) {
      toLastView(visitedViews, view)
    }
  }

  function closeOthersTags() {
    if (!selectedTag.value) return
    router.push(selectedTag.value)
    tagsViewStore.delOthersViews(selectedTag.value)
    moveToCurrentTag()
  }

  function closeLeftTags() {
    if (!selectedTag.value) return
    const { visitedViews } = tagsViewStore.delLeftViews(selectedTag.value)
    if (visitedViews.every((v) => v.path !== route.path)) {
      toLastView(visitedViews, selectedTag.value)
    }
  }

  function closeRightTags() {
    if (!selectedTag.value) return
    const { visitedViews } = tagsViewStore.delRightViews(selectedTag.value)
    if (visitedViews.every((v) => v.path !== route.path)) {
      toLastView(visitedViews, selectedTag.value)
    }
  }

  function closeAllTags(view: TagView) {
    const { visitedViews } = tagsViewStore.delAllViews()
    if (affixTags.value.some((tag) => tag.path === view.path)) {
      if (route.path !== view.path) {
        router.push(view.path as string)
      }
      return
    }
    toLastView(visitedViews, view)
  }

  function toLastView(visitedViews: TagView[], view: TagView) {
    const latestView = visitedViews.slice(-1)[0]
    if (latestView) {
      router.push(latestView.fullPath as string)
    } else {
      // now the default is to redirect to the home page if there is no tags-view,
      // you can adjust it according to your needs.
      if (view.name === 'Dashboard') {
        // to reload home page
        router.replace({ path: '/redirect' + view.fullPath })
      } else {
        router.push('/')
      }
    }
  }

  function openMenu(tag: TagView, e: MouseEvent) {
    const menuMinWidth = 105
    const maxLeft = window.innerWidth - menuMinWidth // Constraint by window width
    const leftPos = e.clientX + 15 // Offset mouse a bit

    if (leftPos > maxLeft) {
      left.value = maxLeft
    } else {
      left.value = leftPos
    }

    top.value = e.clientY
    visible.value = true
    selectedTag.value = tag
  }

  // Stable function reference to avoid re-creation on each render
  const closeMenu = () => {
    visible.value = false
  }

  function handleScrollButton(direction: 'left' | 'right') {
    scrollLeftRight(direction)
  }

  function handleMouseEnter(tag: TagView, index: number) {
    // Check if it's the last tag
    if (index !== visitedViews.value.length - 1) return

    // Check if scroll is needed
    if (!scrollContainer.value) return
    const container = scrollContainer.value
    if (container.scrollWidth <= container.clientWidth) return

    // Scroll to end to ensure the last tag (and its close button) is fully visible
    // We add a small delay to allow the hover transition to start/finish
    // Or we can just scroll immediately.
    // Since the width transition is 300ms, if we scroll immediately, it might be smoother.
    // But calculating the exact width might be tricky during transition.
    // The simplest way is to scroll to the max scrollLeft.

    // Calculate max scroll left
    const maxScrollLeft = container.scrollWidth - container.clientWidth

    // If we are close to the end, just snap to the end
    if (maxScrollLeft - container.scrollLeft < 50) {
      container.scrollTo({ left: maxScrollLeft + 30, behavior: 'smooth' })
      // Clear any existing timeout before creating a new one to avoid leaks
      if (scrollTimeout.value) {
        clearTimeout(scrollTimeout.value)
        scrollTimeout.value = null
      }
      // Ensure we scroll to the new end after transition
      scrollTimeout.value = window.setTimeout(() => {
        if (scrollContainer.value) {
          scrollContainer.value.scrollTo({
            left: scrollContainer.value.scrollWidth,
            behavior: 'smooth'
          })
        }
      }, 300)
    }
  }

  onMounted(() => {
    initTags()
    addTags()
  })
</script>

<template>
  <div
    v-if="settingsStore.showTagsView"
    class="relative h-[34px] w-full bg-white border-b border-primary/5 shadow-md shadow-primary/10 dark:bg-neutral-900 dark:border-primary/5 flex items-center"
  >
    <!-- Left Scroll Button -->
    <button
      class="h-full w-10 flex items-center justify-center border-r border-neutral-100 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800 cursor-pointer z-10 bg-white dark:bg-neutral-900 transition-colors duration-200"
      @click="handleScrollButton('left')"
    >
      <div class="p-1 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all">
        <Icon icon="mdi:chevron-left" class="h-5 w-5 text-neutral-500" />
      </div>
    </button>

    <!-- Scroll Container -->
    <div
      ref="scrollContainer"
      class="flex-1 overflow-x-auto whitespace-nowrap scrollbar-hide scroll-smooth h-full flex items-end px-2"
      @wheel.prevent="handleScroll"
    >
      <router-link
        v-for="(tag, index) in visitedViews"
        :key="tag.path"
        :to="{ path: tag.path, query: tag.query }"
        custom
        v-slot="{ navigate }"
      >
        <div
          @click="navigate"
          @mouseenter="handleMouseEnter(tag, index)"
          @contextmenu.prevent="openMenu(tag, $event)"
          :class="[
            'group relative inline-flex items-center px-3 pt-2 pb-1 mx-1 text-xs font-medium rounded-t-lg cursor-pointer transition-all duration-300 ease-out overflow-hidden select-none origin-bottom shrink-0',
            isActive(tag)
              ? 'bg-primary/5 text-primary border-b-2 border-primary z-10 active-tag'
              : 'bg-neutral-50 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:bg-neutral-800/50 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 border-b-2 border-transparent hover:shadow-sm'
          ]"
        >
          {{ tag.title }}
          <span
            v-if="!isAffix(tag)"
            class="max-w-0 opacity-0 overflow-hidden group-hover:max-w-[20px] group-hover:opacity-100 group-hover:ml-1 transition-all duration-300 ease-out flex items-center"
          >
            <span
              class="rounded-full p-0.5 hover:bg-primary/20 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              @click.stop.prevent="closeSelectedTag(tag)"
            >
              <Icon icon="mdi:close" class="h-3 w-3" />
            </span>
          </span>
        </div>
      </router-link>
    </div>

    <!-- Right Scroll Button -->
    <button
      class="h-full w-10 flex items-center justify-center border-l border-neutral-100 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800 cursor-pointer z-10 bg-white dark:bg-neutral-900 transition-colors duration-200"
      @click="handleScrollButton('right')"
    >
      <div class="p-1 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all">
        <Icon icon="mdi:chevron-right" class="h-5 w-5 text-neutral-500" />
      </div>
    </button>

    <!-- Context Menu -->
    <ul
      v-show="visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      class="fixed z-50 min-w-[140px] rounded-xl bg-white/80 p-1.5 shadow-xl shadow-neutral-200/50 ring-1 ring-neutral-900/5 backdrop-blur-lg focus:outline-none dark:bg-neutral-800/80 dark:shadow-neutral-900/50 dark:ring-neutral-700/50 animate-fade-in-up border border-white/20 dark:border-neutral-700"
    >
      <li
        v-if="selectedTag"
        @click="refreshSelectedTag(selectedTag)"
        class="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-600 transition-all hover:bg-primary/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-primary/10 dark:hover:text-primary-400 cursor-pointer"
      >
        <Icon icon="mdi:refresh" class="h-4 w-4 opacity-70 group-hover:opacity-100" />
        <span>刷新页面</span>
      </li>
      <div class="my-1 h-px w-full bg-neutral-100 dark:bg-neutral-700/50"></div>
      <li
        @click="hasLeftTags && closeLeftTags()"
        class="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all"
        :class="
          hasLeftTags
            ? 'text-neutral-600 hover:bg-primary/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-primary/10 dark:hover:text-primary-400 cursor-pointer'
            : 'text-neutral-400 dark:text-neutral-600 cursor-not-allowed opacity-50'
        "
      >
        <Icon
          icon="mdi:arrow-left-bold-circle-outline"
          class="h-4 w-4"
          :class="hasLeftTags ? 'opacity-70 group-hover:opacity-100' : ''"
        />
        <span>关闭左侧</span>
      </li>
      <li
        @click="hasRightTags && closeRightTags()"
        class="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all"
        :class="
          hasRightTags
            ? 'text-neutral-600 hover:bg-primary/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-primary/10 dark:hover:text-primary-400 cursor-pointer'
            : 'text-neutral-400 dark:text-neutral-600 cursor-not-allowed opacity-50'
        "
      >
        <Icon
          icon="mdi:arrow-right-bold-circle-outline"
          class="h-4 w-4"
          :class="hasRightTags ? 'opacity-70 group-hover:opacity-100' : ''"
        />
        <span>关闭右侧</span>
      </li>
      <li
        @click="hasOthersTags && closeOthersTags()"
        class="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all"
        :class="
          hasOthersTags
            ? 'text-neutral-600 hover:bg-primary/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-primary/10 dark:hover:text-primary-400 cursor-pointer'
            : 'text-neutral-400 dark:text-neutral-600 cursor-not-allowed opacity-50'
        "
      >
        <Icon
          icon="mdi:close-circle-outline"
          class="h-4 w-4"
          :class="hasOthersTags ? 'opacity-70 group-hover:opacity-100' : ''"
        />
        <span>关闭其他</span>
      </li>
      <div class="my-1 h-px w-full bg-neutral-100 dark:bg-neutral-700/50"></div>
      <li
        v-if="selectedTag"
        @click="closeAllTags(selectedTag)"
        class="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition-all hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30 dark:hover:text-red-300 cursor-pointer"
      >
        <Icon
          icon="mdi:minus-circle-multiple-outline"
          class="h-4 w-4 opacity-70 group-hover:opacity-100"
        />
        <span>关闭所有</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
  @keyframes contextMenuFadeInUp {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .animate-fade-in-up {
    animation: contextMenuFadeInUp 0.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    transform-origin: top left;
  }
</style>
