<script setup lang="ts">
  import ColorPicker from '@/components/ui/ColorPicker.vue'
  import { useSettingsStore } from '@/stores/settings'
  import { Icon } from '@iconify/vue'
  import { computed, onUnmounted, ref, watch } from 'vue'

  const settingsStore = useSettingsStore()

  const colors = [
    '#4f46e5', // Indigo (Default)
    '#2563eb', // Blue
    '#0891b2', // Cyan
    '#059669', // Emerald
    '#d97706', // Amber
    '#db2777', // Pink
    '#dc2626', // Red
    '#7c3aed' // Violet
  ]

  const isCustomColor = computed(
    () => !colors.some((c) => c.toLowerCase() === settingsStore.primaryColor.toLowerCase())
  )

  const activeTab = ref<'appearance' | 'layout' | 'interface'>('appearance')

  const tabs = [
    { id: 'appearance', label: '外观', icon: 'mdi:palette-outline' },
    { id: 'layout', label: '布局', icon: 'mdi:view-dashboard-outline' },
    { id: 'interface', label: '界面', icon: 'mdi:tune-vertical' }
  ] as const

  watch(
    () => settingsStore.settingsDrawerOpen,
    (open) => {
      document.body.style.overflow = open ? 'hidden' : ''
    }
  )

  onUnmounted(() => {
    document.body.style.overflow = ''
  })
</script>

<template>
  <div
    class="fixed inset-y-0 right-0 z-50 flex w-80 flex-col border-l border-neutral-100 bg-white shadow-2xl transition-transform duration-300 dark:border-neutral-800 dark:bg-neutral-900"
    :class="!settingsStore.settingsDrawerOpen ? 'translate-x-full' : 'translate-x-0'"
  >
    <!-- Header -->
    <div
      class="flex h-16 shrink-0 items-center justify-between border-b border-neutral-100 px-6 dark:border-neutral-800"
    >
      <h3 class="text-lg font-bold text-neutral-800 dark:text-neutral-100">主题配置</h3>
      <button
        @click="settingsStore.toggleSettingsDrawer"
        class="rounded-full p-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        <Icon icon="mdi:close" class="h-5 w-5 text-neutral-500" />
      </button>
    </div>

    <!-- Tabs -->
    <div class="border-b border-neutral-100 px-2 pt-2 dark:border-neutral-800">
      <div class="flex space-x-1">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-medium transition-colors"
          :class="[
            activeTab === tab.id
              ? 'border-primary text-primary'
              : 'border-transparent text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
          ]"
        >
          <Icon :icon="tab.icon" class="h-4 w-4" />
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Content -->
    <div class="scrollbar-hide flex-1 overflow-y-auto p-6 space-y-8">
      <!-- Appearance Tab -->
      <div v-show="activeTab === 'appearance'" class="space-y-8">
        <!-- Theme Mode -->
        <section>
          <h4
            class="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
          >
            主题模式
          </h4>
          <div class="grid grid-cols-2 gap-4">
            <button
              @click="settingsStore.setTheme('light')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
              :class="
                settingsStore.theme === 'light'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:white-balance-sunny" class="h-6 w-6" />
              <span class="text-sm font-medium">明亮</span>
            </button>
            <button
              @click="settingsStore.setTheme('dark')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
              :class="
                settingsStore.theme === 'dark'
                  ? 'border-primary bg-neutral-800 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:weather-night" class="h-6 w-6" />
              <span class="text-sm font-medium">暗黑</span>
            </button>
          </div>
        </section>

        <!-- Primary Color -->
        <section>
          <h4
            class="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
          >
            主题色
          </h4>
          <div class="space-y-4">
            <div class="grid grid-cols-4 gap-3">
              <button
                v-for="color in colors"
                :key="color"
                @click="settingsStore.setPrimaryColor(color)"
                class="group relative flex h-10 w-full items-center justify-center rounded-xl shadow-sm transition-all hover:scale-105 hover:shadow-md active:scale-95"
                :style="{ backgroundColor: color }"
              >
                <Icon
                  v-if="settingsStore.primaryColor.toLowerCase() === color.toLowerCase()"
                  icon="mdi:check"
                  class="h-5 w-5 text-white drop-shadow-md"
                />
              </button>
            </div>

            <!-- Custom Color Picker -->
            <div
              class="relative flex h-10 w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 transition-all hover:shadow-md dark:border-neutral-700"
              :class="[
                isCustomColor ? 'border-2' : 'border border-neutral-200 dark:border-neutral-700'
              ]"
              :style="{
                borderColor: settingsStore.primaryColor
              }"
            >
              <!-- Background Gradient (only show when custom color is NOT selected) -->
              <div
                v-if="!isCustomColor"
                class="absolute inset-0 z-0 opacity-20"
                style="
                  background: conic-gradient(
                    from 180deg at 50% 50%,
                    #ff0000 0deg,
                    #ffa500 60deg,
                    #ffff00 120deg,
                    #008000 180deg,
                    #0000ff 240deg,
                    #4b0082 300deg,
                    #ee82ee 360deg
                  );
                "
              ></div>

              <!-- Content -->
              <div
                class="relative z-10 flex items-center justify-center w-full h-full gap-2 pointer-events-none"
              >
                <!-- Always show the slight background tint for the current color -->
                <div
                  class="absolute inset-0 opacity-10"
                  :style="{ backgroundColor: settingsStore.primaryColor }"
                ></div>

                <Icon
                  icon="mdi:palette"
                  class="h-5 w-5"
                  :style="{ color: settingsStore.primaryColor }"
                />

                <span class="text-sm font-medium uppercase text-neutral-700 dark:text-neutral-200">
                  {{ settingsStore.primaryColor }}
                </span>
              </div>

              <!-- Pickr Component Overlay -->
              <div class="absolute inset-0 z-20">
                <ColorPicker v-model="settingsStore.primaryColor" theme="nano" />
              </div>
            </div>
          </div>
        </section>

        <!-- Navigation Style -->
        <section>
          <div class="flex items-center justify-between mb-4">
            <h4
              class="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
            >
              导航风格
            </h4>
            <div
              v-if="settingsStore.layoutMode === 'top' || settingsStore.theme === 'dark'"
              class="flex items-center gap-1 text-xs text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-md"
            >
              <Icon icon="mdi:alert-circle-outline" class="h-3.5 w-3.5" />
              <span>{{
                settingsStore.theme === 'dark' ? '暗黑模式下不可用' : 'Top 模式下不生效'
              }}</span>
            </div>
          </div>

          <div
            class="grid grid-cols-2 gap-4 transition-opacity duration-300"
            :class="
              settingsStore.layoutMode === 'top' || settingsStore.theme === 'dark'
                ? 'opacity-50 pointer-events-none grayscale'
                : ''
            "
          >
            <button
              @click="settingsStore.setMenuStyle('dark')"
              class="relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
              :class="
                settingsStore.menuStyle === 'dark'
                  ? 'border-primary text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600 text-neutral-700 dark:text-neutral-200'
              "
            >
              <div
                class="h-8 w-16 rounded bg-neutral-900 shadow-sm border border-neutral-200 dark:border-neutral-700"
              ></div>
              <span class="text-sm font-medium">暗黑</span>
            </button>
            <button
              @click="settingsStore.setMenuStyle('white')"
              class="relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
              :class="
                settingsStore.menuStyle === 'white'
                  ? 'border-primary text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600 text-neutral-700 dark:text-neutral-200'
              "
            >
              <div
                class="h-8 w-16 rounded bg-white shadow-sm border border-neutral-200 dark:border-neutral-700"
              ></div>
              <span class="text-sm font-medium">皎洁白</span>
            </button>
            <button
              @click="settingsStore.setMenuStyle('klein')"
              class="relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
              :class="
                settingsStore.menuStyle === 'klein'
                  ? 'border-primary text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600 text-neutral-700 dark:text-neutral-200'
              "
            >
              <div
                class="h-8 w-16 rounded bg-klein-texture shadow-sm border border-neutral-200 dark:border-neutral-700"
              ></div>
              <span class="text-sm font-medium">克莱因蓝</span>
            </button>
            <button
              @click="settingsStore.setMenuStyle('fantasy')"
              class="relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all"
              :class="
                settingsStore.menuStyle === 'fantasy'
                  ? 'border-primary text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600 text-neutral-700 dark:text-neutral-200'
              "
            >
              <div
                class="h-8 w-16 rounded bg-linear-to-br from-indigo-900 via-purple-900 to-neutral-900 shadow-sm border border-neutral-200 dark:border-neutral-700"
              ></div>
              <span class="text-sm font-medium">幻想图</span>
            </button>
          </div>
        </section>

        <!-- Gray Mode -->
        <section>
          <div
            class="flex items-center justify-between rounded-xl border border-neutral-100 p-4 dark:border-neutral-800"
          >
            <div class="flex flex-col">
              <span class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
                >灰色模式</span
              >
              <span class="text-xs text-neutral-400">致哀或特殊时期使用</span>
            </div>
            <button
              @click="settingsStore.toggleGrayMode"
              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              :class="settingsStore.grayMode ? 'bg-primary' : 'bg-neutral-200 dark:bg-neutral-700'"
            >
              <span
                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                :class="settingsStore.grayMode ? 'translate-x-6' : 'translate-x-1'"
              />
            </button>
          </div>
        </section>
      </div>

      <!-- Layout Tab -->
      <div v-show="activeTab === 'layout'" class="space-y-8">
        <!-- Layout Mode -->
        <section>
          <h4
            class="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
          >
            布局模式
          </h4>
          <div class="grid grid-cols-3 gap-2">
            <button
              @click="settingsStore.setLayoutMode('default')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.layoutMode === 'default'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:view-column" class="h-5 w-5" />
              <span class="text-xs font-medium">双栏</span>
            </button>
            <button
              @click="settingsStore.setLayoutMode('single')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.layoutMode === 'single'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:view-list" class="h-5 w-5" />
              <span class="text-xs font-medium">单栏</span>
            </button>
            <button
              @click="settingsStore.setLayoutMode('top')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.layoutMode === 'top'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:border-top-variant" class="h-5 w-5" />
              <span class="text-xs font-medium">顶部</span>
            </button>
          </div>
        </section>

        <!-- Footer Settings -->
        <section>
          <h4
            class="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
          >
            页脚设置
          </h4>
          <div class="space-y-4">
            <div
              class="flex items-center justify-between rounded-xl border border-neutral-100 p-4 dark:border-neutral-800"
            >
              <span class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
                >显示页脚</span
              >
              <button
                @click="settingsStore.toggleFooter"
                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                :class="
                  settingsStore.showFooter ? 'bg-primary' : 'bg-neutral-200 dark:bg-neutral-700'
                "
              >
                <span
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  :class="settingsStore.showFooter ? 'translate-x-6' : 'translate-x-1'"
                />
              </button>
            </div>

            <!-- Footer Sub-options -->
            <div
              v-if="settingsStore.showFooter"
              class="space-y-3 rounded-xl border border-neutral-100 bg-neutral-50/50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50"
            >
              <!-- Position Mode -->
              <div class="flex items-center justify-between">
                <span class="text-xs font-medium text-neutral-600 dark:text-neutral-400"
                  >固定位置</span
                >
                <div class="flex rounded-lg bg-neutral-200/50 p-1 dark:bg-neutral-700/50">
                  <button
                    v-for="mode in [
                      { value: 'static', label: '静态' },
                      { value: 'fixed', label: '固定' }
                    ]"
                    :key="mode.value"
                    @click="settingsStore.setFooterLayout(mode.value as 'static' | 'fixed')"
                    class="rounded-md px-3 py-1 text-xs font-medium transition-all"
                    :class="
                      settingsStore.footerLayout === mode.value
                        ? 'bg-white text-primary shadow-sm dark:bg-neutral-600 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
                    "
                  >
                    {{ mode.label }}
                  </button>
                </div>
              </div>

              <!-- Divider -->
              <div class="h-px w-full bg-neutral-200 dark:bg-neutral-700"></div>

              <!-- Content Alignment -->
              <div class="flex items-center justify-between">
                <span class="text-xs font-medium text-neutral-600 dark:text-neutral-400"
                  >内容布局</span
                >
                <div class="flex rounded-lg bg-neutral-200/50 p-1 dark:bg-neutral-700/50">
                  <button
                    v-for="mode in [
                      { value: 'normal', label: '普通' },
                      { value: 'centered', label: '居中' }
                    ]"
                    :key="mode.value"
                    @click="settingsStore.setFooterContentMode(mode.value as 'normal' | 'centered')"
                    class="rounded-md px-3 py-1 text-xs font-medium transition-all"
                    :class="
                      settingsStore.footerContentMode === mode.value
                        ? 'bg-white text-primary shadow-sm dark:bg-neutral-600 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
                    "
                  >
                    {{ mode.label }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Interface Tab -->
      <div v-show="activeTab === 'interface'" class="space-y-8">
        <!-- Components -->
        <section>
          <h4
            class="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
          >
            组件显示
          </h4>
          <div class="space-y-4">
            <div
              class="flex items-center justify-between rounded-xl border border-neutral-100 p-4 dark:border-neutral-800"
            >
              <span class="text-sm font-medium text-neutral-700 dark:text-neutral-200">多页签</span>
              <button
                @click="settingsStore.toggleTagsView"
                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                :class="
                  settingsStore.showTagsView ? 'bg-primary' : 'bg-neutral-200 dark:bg-neutral-700'
                "
              >
                <span
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  :class="settingsStore.showTagsView ? 'translate-x-6' : 'translate-x-1'"
                />
              </button>
            </div>

            <div
              v-if="settingsStore.layoutMode !== 'top'"
              class="flex items-center justify-between rounded-xl border border-neutral-100 p-4 dark:border-neutral-800"
            >
              <div class="flex flex-col">
                <span class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
                  >面包屑导航</span
                >
                <span class="text-xs text-neutral-400">仅侧边栏模式有效</span>
              </div>
              <button
                @click="settingsStore.toggleBreadcrumb"
                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                :class="
                  settingsStore.showBreadcrumb ? 'bg-primary' : 'bg-neutral-200 dark:bg-neutral-700'
                "
              >
                <span
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  :class="settingsStore.showBreadcrumb ? 'translate-x-6' : 'translate-x-1'"
                />
              </button>
            </div>

            <div
              v-if="settingsStore.layoutMode === 'single'"
              class="flex items-center justify-between rounded-xl border border-neutral-100 p-4 dark:border-neutral-800"
            >
              <div class="flex flex-col">
                <span class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
                  >侧边栏手风琴</span
                >
                <span class="text-xs text-neutral-400">仅单栏模式有效</span>
              </div>
              <button
                @click="settingsStore.toggleSidebarAccordion"
                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                :class="
                  settingsStore.sidebarAccordion
                    ? 'bg-primary'
                    : 'bg-neutral-200 dark:bg-neutral-700'
                "
              >
                <span
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  :class="settingsStore.sidebarAccordion ? 'translate-x-6' : 'translate-x-1'"
                />
              </button>
            </div>
          </div>
        </section>

        <!-- Animation -->
        <section>
          <h4
            class="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500"
          >
            页面切换动画
          </h4>
          <div class="grid grid-cols-2 gap-2">
            <button
              @click="settingsStore.setPageTransition('fade')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.pageTransition === 'fade'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:transition-masked" class="h-5 w-5" />
              <span class="text-xs font-medium">淡入淡出</span>
            </button>
            <button
              @click="settingsStore.setPageTransition('slide-right')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.pageTransition === 'slide-right'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:arrow-right-thin" class="h-5 w-5" />
              <span class="text-xs font-medium">向右滑动</span>
            </button>
            <button
              @click="settingsStore.setPageTransition('slide-up')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.pageTransition === 'slide-up'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:arrow-up-thin" class="h-5 w-5" />
              <span class="text-xs font-medium">向上滑动</span>
            </button>
            <button
              @click="settingsStore.setPageTransition('zoom')"
              class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all"
              :class="
                settingsStore.pageTransition === 'zoom'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600'
              "
            >
              <Icon icon="mdi:magnify-plus-outline" class="h-5 w-5" />
              <span class="text-xs font-medium">缩放</span>
            </button>
          </div>
        </section>
      </div>
    </div>

    <!-- Footer Info -->
    <div
      class="border-t border-neutral-100 bg-neutral-50/50 p-4 text-center backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-800/50"
    >
      <div class="mb-3 flex justify-center gap-4">
        <a
          href="#"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-400 shadow-sm transition-all hover:-translate-y-0.5 hover:text-primary hover:shadow-md dark:bg-neutral-800 dark:text-neutral-500 dark:hover:text-primary"
        >
          <Icon icon="mdi:github" class="h-5 w-5" />
        </a>
        <a
          href="#"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-400 shadow-sm transition-all hover:-translate-y-0.5 hover:text-primary hover:shadow-md dark:bg-neutral-800 dark:text-neutral-500 dark:hover:text-primary"
        >
          <Icon icon="mdi:web" class="h-5 w-5" />
        </a>
        <a
          href="#"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-400 shadow-sm transition-all hover:-translate-y-0.5 hover:text-primary hover:shadow-md dark:bg-neutral-800 dark:text-neutral-500 dark:hover:text-primary"
        >
          <Icon icon="mdi:email-outline" class="h-5 w-5" />
        </a>
      </div>
      <p class="text-xs font-medium text-neutral-400 dark:text-neutral-500">
        Vue Template Admin
        <span
          class="ml-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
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
    class="fixed inset-0 z-40 overflow-hidden bg-black/20 backdrop-blur-sm transition-opacity"
  ></div>
</template>

<style scoped>
  .bg-klein-texture {
    background-color: #002fa7;
    background-image:
      radial-gradient(at 0% 0%, hsla(222, 100%, 33%, 1) 0, transparent 50%),
      radial-gradient(at 100% 100%, hsla(222, 100%, 15%, 1) 0, transparent 50%),
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25'%3E%3Cdefs%3E%3Cpattern id='pattern' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M0 100 C 20 0 50 0 100 100 Z M0 100 C 20 0 50 0 100 100 Z M0 100 C 20 0 50 0 100 100 Z' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3Cpath d='M0 50 Q 25 25 50 50 T 100 50' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3Cpath d='M0 25 Q 25 0 50 25 T 100 25' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3Cpath d='M0 75 Q 25 50 50 75 T 100 75' fill='none' stroke='white' stroke-width='0.5' opacity='0.03'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23pattern)'/%3E%3C/svg%3E");
    background-size:
      100% 100%,
      100% 100%,
      200px 200px;
  }
</style>
