<script setup lang="ts">
  import { useSettingsStore } from '@/stores/settings'
  import { useTagsViewStore } from '@/stores/tagsView'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import Footer from './Footer/index.vue'

  const route = useRoute()
  const tagsViewStore = useTagsViewStore()
  const settingsStore = useSettingsStore()

  const cachedViews = computed(() => tagsViewStore.cachedViews)
  // Use fullPath to trigger component refresh on parameter changes (query/hash)
  const key = computed(() => route.fullPath)

  const transitionName = computed(() => settingsStore.pageTransition || 'fade')
</script>

<template>
  <div class="relative flex w-full flex-1 flex-col overflow-hidden">
    <!-- Scrollable content area -->
    <div
      class="flex-1 overflow-y-auto overflow-x-hidden transition-all duration-300 scroll-smooth"
      :class="{ 'pb-12': settingsStore.showFooter && settingsStore.footerLayout === 'fixed' }"
    >
      <div class="flex min-h-full flex-col">
        <div class="flex-1 p-6">
          <router-view v-slot="{ Component }">
            <transition :name="transitionName" mode="out-in">
              <keep-alive :include="cachedViews">
                <component :is="Component" :key="key" />
              </keep-alive>
            </transition>
          </router-view>
        </div>
        <Footer v-if="settingsStore.showFooter && settingsStore.footerLayout === 'static'" />
      </div>
    </div>

    <!-- Fixed Footer -->
    <Footer
      v-if="settingsStore.showFooter && settingsStore.footerLayout === 'fixed'"
      class="absolute bottom-0 left-0 right-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]"
    />
  </div>
</template>

<style scoped>
  /* Page transition animations */
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.3s ease;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  .slide-right-enter-active,
  .slide-right-leave-active {
    transition: all 0.3s ease;
  }
  .slide-right-enter-from {
    opacity: 0;
    transform: translateX(-20px);
  }
  .slide-right-leave-to {
    opacity: 0;
    transform: translateX(20px);
  }

  .slide-up-enter-active,
  .slide-up-leave-active {
    transition: all 0.3s ease;
  }
  .slide-up-enter-from {
    opacity: 0;
    transform: translateY(20px);
  }
  .slide-up-leave-to {
    opacity: 0;
    transform: translateY(-20px);
  }

  .zoom-enter-active,
  .zoom-leave-active {
    transition: all 0.3s ease;
  }
  .zoom-enter-from {
    opacity: 0;
    transform: scale(0.95);
  }
  .zoom-leave-to {
    opacity: 0;
    transform: scale(0.95);
  }
</style>
