<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import { useTagsViewStore } from '@/stores/tagsView'
import { useMotion, type MotionVariants } from '@vueuse/motion'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Footer from './Footer/index.vue'

const route = useRoute()
const tagsViewStore = useTagsViewStore()
const settingsStore = useSettingsStore()

const cachedViews = computed(() => tagsViewStore.cachedViews)
const key = computed(() => route.path)

const transitions: Record<string, MotionVariants<string>> = {
  fade: {
    initial: { opacity: 0 },
    enter: { opacity: 1, transition: { duration: 300 } },
    leave: { opacity: 0, transition: { duration: 300 } },
  },
  'slide-right': {
    initial: { opacity: 0, x: -20 },
    enter: { opacity: 1, x: 0, transition: { duration: 300 } },
    leave: { opacity: 0, x: 20, transition: { duration: 300 } },
  },
  'slide-up': {
    initial: { opacity: 0, y: 20 },
    enter: { opacity: 1, y: 0, transition: { duration: 300 } },
    leave: { opacity: 0, y: -20, transition: { duration: 300 } },
  },
  zoom: {
    initial: { opacity: 0, scale: 0.95 },
    enter: { opacity: 1, scale: 1, transition: { duration: 300 } },
    leave: { opacity: 0, scale: 0.95, transition: { duration: 300 } },
  },
}

const onEnter = async (el: Element, done: () => void) => {
  const variant = transitions[settingsStore.pageTransition] || transitions.fade
  if (!variant) return done()

  const motion = useMotion(el as HTMLElement, {
    initial: variant.initial,
    enter: variant.enter,
  })
  await motion.apply('enter')
  done()
}

const onLeave = async (el: Element, done: () => void) => {
  const variant = transitions[settingsStore.pageTransition] || transitions.fade
  if (!variant) return done()

  const motion = useMotion(el as HTMLElement, {
    leave: variant.leave,
  })
  await motion.apply('leave')
  done()
}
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
            <transition mode="out-in" :css="false" @enter="onEnter" @leave="onLeave">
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
/* Styles removed as we are using js animations */
</style>
