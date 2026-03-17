<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import { Icon } from '@iconify/vue'
import { ref, watch } from 'vue'
import { SketchPicker } from 'vue-color'

const settingsStore = useSettingsStore()

const colors = [
  '#4f46e5', // Indigo (Default)
  '#2563eb', // Blue
  '#0891b2', // Cyan
  '#059669', // Emerald
  '#d97706', // Amber
  '#db2777', // Pink
  '#dc2626', // Red
  '#7c3aed', // Violet
]

const showColorPicker = ref(false)

// Sync SketchPicker value with store
const sketchColor = ref(settingsStore.primaryColor)

watch(sketchColor, (newColor: { hex: string } | string) => {
  // vue-color emits an object with hex property
  if (typeof newColor === 'object' && newColor && 'hex' in newColor) {
    settingsStore.setPrimaryColor(newColor.hex)
  } else if (typeof newColor === 'string') {
    settingsStore.setPrimaryColor(newColor)
  }
})

// Update sketchColor when store changes from elsewhere (e.g. preset buttons)
watch(
  () => settingsStore.primaryColor,
  (newColor) => {
    sketchColor.value = newColor
  },
)

// Close color picker when drawer is closed
watch(
  () => settingsStore.settingsDrawerOpen,
  (isOpen) => {
    if (!isOpen) {
      showColorPicker.value = false
    }
  },
)

const toggleColorPicker = () => {
  showColorPicker.value = !showColorPicker.value
}
</script>

<template>
  <div
    class="fixed inset-y-0 right-0 z-50 w-80 bg-white shadow-2xl transition-transform duration-300 dark:bg-slate-900 border-l border-gray-100 dark:border-gray-800 flex flex-col"
    :class="!settingsStore.settingsDrawerOpen ? 'translate-x-full' : 'translate-x-0'"
  >
    <div
      class="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 px-6 dark:border-gray-800"
    >
      <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100">Theme Settings</h3>
      <button
        @click="settingsStore.toggleSettingsDrawer"
        class="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Icon icon="mdi:close" class="h-5 w-5 text-gray-500" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
      <!-- Theme Mode -->
      <div>
        <h4
          class="mb-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Mode
        </h4>
        <div class="grid grid-cols-2 gap-4">
          <button
            @click="settingsStore.setTheme('light')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
            :class="
              settingsStore.theme === 'light'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:white-balance-sunny" class="h-6 w-6" />
            <span class="text-sm font-medium">Light</span>
          </button>
          <button
            @click="settingsStore.setTheme('dark')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
            :class="
              settingsStore.theme === 'dark'
                ? 'border-primary bg-slate-800 text-primary-400'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:weather-night" class="h-6 w-6" />
            <span class="text-sm font-medium">Dark</span>
          </button>
        </div>
      </div>

      <!-- Primary Color -->
      <div>
        <h4
          class="mb-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Primary Color
        </h4>
        <div class="space-y-4">
          <!-- Preset Colors Grid -->
          <div class="grid grid-cols-4 gap-3">
            <button
              v-for="color in colors"
              :key="color"
              @click="settingsStore.setPrimaryColor(color)"
              class="group relative flex h-10 w-full items-center justify-center rounded-xl shadow-sm transition-all hover:scale-105 hover:shadow-md active:scale-95"
              :style="{ backgroundColor: color }"
            >
              <Icon
                v-if="settingsStore.primaryColor === color"
                icon="mdi:check"
                class="h-5 w-5 text-white drop-shadow-md"
              />
            </button>
          </div>

          <!-- Custom Color Picker Button -->
          <div class="relative">
            <button
              @click="toggleColorPicker"
              class="relative flex h-10 w-full items-center justify-center rounded-xl transition-all hover:shadow-md active:scale-95 overflow-hidden"
              :class="[
                !colors.includes(settingsStore.primaryColor)
                  ? 'border-2'
                  : 'border border-gray-200 dark:border-gray-700',
              ]"
              :style="{
                borderColor: !colors.includes(settingsStore.primaryColor)
                  ? settingsStore.primaryColor
                  : undefined,
              }"
            >
              <!-- Background & Content -->
              <div
                class="absolute inset-0 z-10 flex items-center justify-center gap-2"
                :style="{
                  background: !colors.includes(settingsStore.primaryColor)
                    ? 'transparent'
                    : 'conic-gradient(from 180deg at 50% 50%, #FF0000 0deg, #FFA500 60deg, #FFFF00 120deg, #008000 180deg, #0000FF 240deg, #4B0082 300deg, #EE82EE 360deg)',
                }"
              >
                <!-- Show Custom Color Preview if selected -->
                <div
                  v-if="!colors.includes(settingsStore.primaryColor)"
                  class="absolute inset-0 opacity-10"
                  :style="{ backgroundColor: settingsStore.primaryColor }"
                ></div>

                <Icon
                  v-if="!colors.includes(settingsStore.primaryColor)"
                  icon="mdi:palette"
                  class="h-5 w-5"
                  :style="{ color: settingsStore.primaryColor }"
                />
                <Icon v-else icon="mdi:plus" class="h-5 w-5 text-white drop-shadow-md" />
                <span
                  class="text-sm font-medium"
                  :class="
                    !colors.includes(settingsStore.primaryColor)
                      ? 'text-slate-700 dark:text-slate-200 uppercase'
                      : 'text-white drop-shadow-md'
                  "
                >
                  {{
                    !colors.includes(settingsStore.primaryColor)
                      ? settingsStore.primaryColor
                      : 'Custom Color'
                  }}
                </span>
              </div>
            </button>

            <!-- SketchPicker Dropdown -->
            <div v-if="showColorPicker" class="absolute left-0 top-12 z-50">
              <div class="fixed inset-0 z-40" @click="showColorPicker = false"></div>
              <div class="relative z-50 shadow-xl rounded-md">
                <SketchPicker v-model="sketchColor" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Layout Options -->
      <div>
        <h4
          class="mb-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Layout
        </h4>
        <div class="grid grid-cols-3 gap-2">
          <button
            @click="settingsStore.setLayoutMode('default')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.layoutMode === 'default'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:view-column" class="h-5 w-5" />
            <span class="text-xs font-medium">Double</span>
          </button>
          <button
            @click="settingsStore.setLayoutMode('single')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.layoutMode === 'single'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:view-list" class="h-5 w-5" />
            <span class="text-xs font-medium">Single</span>
          </button>
          <button
            @click="settingsStore.setLayoutMode('top')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.layoutMode === 'top'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:border-top-variant" class="h-5 w-5" />
            <span class="text-xs font-medium">Top</span>
          </button>
        </div>
      </div>

      <!-- Footer Settings -->
      <div>
        <h4
          class="mb-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Footer
        </h4>
        <div class="space-y-4">
          <!-- Show Footer Toggle -->
          <div
            class="flex items-center justify-between rounded-xl border border-gray-100 p-4 dark:border-gray-800"
          >
            <span class="text-sm font-medium text-slate-700 dark:text-slate-200">Show Footer</span>
            <button
              @click="settingsStore.toggleFooter"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              :class="settingsStore.showFooter ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'"
            >
              <span
                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                :class="settingsStore.showFooter ? 'translate-x-6' : 'translate-x-1'"
              />
            </button>
          </div>

          <!-- Footer Layout Mode -->
          <div v-if="settingsStore.showFooter" class="grid grid-cols-2 gap-2">
            <button
              @click="settingsStore.setFooterLayout('static')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.footerLayout === 'static'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
              "
            >
              <Icon icon="mdi:page-layout-footer" class="h-5 w-5" />
              <span class="text-xs font-medium">Static</span>
            </button>
            <button
              @click="settingsStore.setFooterLayout('fixed')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.footerLayout === 'fixed'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
              "
            >
              <Icon icon="mdi:dock-bottom" class="h-5 w-5" />
              <span class="text-xs font-medium">Fixed</span>
            </button>
          </div>

          <!-- Footer Content Mode -->
          <div v-if="settingsStore.showFooter" class="grid grid-cols-2 gap-2">
            <button
              @click="settingsStore.updateFooterContentMode('normal')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.footerContentMode === 'normal'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
              "
            >
              <Icon icon="mdi:view-split-vertical" class="h-5 w-5" />
              <span class="text-xs font-medium">Normal</span>
            </button>
            <button
              @click="settingsStore.updateFooterContentMode('centered')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.footerContentMode === 'centered'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
              "
            >
              <Icon icon="mdi:format-horizontal-align-center" class="h-5 w-5" />
              <span class="text-xs font-medium">Centered</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Page Transition -->
      <div>
        <h4
          class="mb-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Page Transition
        </h4>
        <div class="grid grid-cols-2 gap-2">
          <button
            @click="settingsStore.setPageTransition('fade')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.pageTransition === 'fade'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:transition-masked" class="h-5 w-5" />
            <span class="text-xs font-medium">Fade</span>
          </button>
          <button
            @click="settingsStore.setPageTransition('slide-right')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.pageTransition === 'slide-right'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:arrow-right-thin" class="h-5 w-5" />
            <span class="text-xs font-medium">Slide Right</span>
          </button>
          <button
            @click="settingsStore.setPageTransition('slide-up')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.pageTransition === 'slide-up'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:arrow-up-thin" class="h-5 w-5" />
            <span class="text-xs font-medium">Slide Up</span>
          </button>
          <button
            @click="settingsStore.setPageTransition('zoom')"
            class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
            :class="
              settingsStore.pageTransition === 'zoom'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            "
          >
            <Icon icon="mdi:magnify-plus-outline" class="h-5 w-5" />
            <span class="text-xs font-medium">Zoom</span>
          </button>
        </div>
      </div>

      <!-- Interface Settings -->
      <div>
        <h4
          class="mb-4 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
        >
          Interface
        </h4>
        <div
          v-if="settingsStore.layoutMode === 'single'"
          class="flex items-center justify-between rounded-xl border border-gray-100 p-4 dark:border-gray-800 mb-4"
        >
          <span class="text-sm font-medium text-slate-700 dark:text-slate-200"
            >Sidebar Accordion</span
          >
          <button
            @click="settingsStore.toggleSidebarAccordion"
            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            :class="settingsStore.sidebarAccordion ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'"
          >
            <span
              class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              :class="settingsStore.sidebarAccordion ? 'translate-x-6' : 'translate-x-1'"
            />
          </button>
        </div>

        <div
          class="flex items-center justify-between rounded-xl border border-gray-100 p-4 dark:border-gray-800"
        >
          <span class="text-sm font-medium text-slate-700 dark:text-slate-200">Tags View</span>
          <button
            @click="settingsStore.toggleTagsView"
            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            :class="settingsStore.showTagsView ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'"
          >
            <span
              class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              :class="settingsStore.showTagsView ? 'translate-x-6' : 'translate-x-1'"
            />
          </button>
        </div>

        <div
          class="mt-4 flex items-center justify-between rounded-xl border border-gray-100 p-4 dark:border-gray-800"
        >
          <span class="text-sm font-medium text-slate-700 dark:text-slate-200">Gray Mode</span>
          <button
            @click="settingsStore.toggleGrayMode"
            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            :class="settingsStore.grayMode ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'"
          >
            <span
              class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              :class="settingsStore.grayMode ? 'translate-x-6' : 'translate-x-1'"
            />
          </button>
        </div>
      </div>
    </div>

    <!-- Version Info Footer -->
    <div
      class="border-t border-gray-100 p-4 text-center dark:border-gray-800 bg-gray-50/50 dark:bg-slate-800/50 backdrop-blur-sm"
    >
      <div class="mb-3 flex justify-center gap-4">
        <a
          href="#"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm transition-all hover:text-primary hover:shadow-md hover:-translate-y-0.5 dark:bg-slate-800 dark:text-gray-500 dark:hover:text-primary"
        >
          <Icon icon="mdi:github" class="h-5 w-5" />
        </a>
        <a
          href="#"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm transition-all hover:text-primary hover:shadow-md hover:-translate-y-0.5 dark:bg-slate-800 dark:text-gray-500 dark:hover:text-primary"
        >
          <Icon icon="mdi:web" class="h-5 w-5" />
        </a>
        <a
          href="#"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm transition-all hover:text-primary hover:shadow-md hover:-translate-y-0.5 dark:bg-slate-800 dark:text-gray-500 dark:hover:text-primary"
        >
          <Icon icon="mdi:email-outline" class="h-5 w-5" />
        </a>
      </div>
      <p class="text-xs text-gray-400 dark:text-gray-500 font-medium">
        Vue Template Admin
        <span
          class="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600 dark:bg-slate-800 dark:text-gray-400"
        >
          v1.0.0
        </span>
      </p>
    </div>
  </div>

  <!-- Overlay -->
  <div
    v-if="settingsStore.settingsDrawerOpen"
    @click="settingsStore.toggleSettingsDrawer"
    class="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity"
  ></div>
</template>
