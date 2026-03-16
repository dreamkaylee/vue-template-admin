import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useSettingsStore = defineStore(
  'settings',
  () => {
    // Theme Configuration
    const theme = ref<'light' | 'dark'>('light')
    const primaryColor = ref('#4f46e5') // Indigo (Default from Settings component)
    const layoutMode = ref<'default' | 'top' | 'mix' | 'single'>('default') // 'default' for left double sidebar, 'single' for accordion
    const sidebarWidth = ref(260)
    const sidebarCollapsed = ref(false)
    const settingsDrawerOpen = ref(false)
    const showTagsView = ref(true)

    // Watchers for persistence and side effects
    watch(
      theme,
      (newTheme) => {
        if (newTheme === 'dark') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      },
      { immediate: true },
    )

    watch(
      primaryColor,
      (newColor) => {
        document.documentElement.style.setProperty('--color-primary', newColor)
      },
      { immediate: true },
    )

    // Actions
    function toggleTheme() {
      theme.value = theme.value === 'light' ? 'dark' : 'light'
    }

    function setTheme(newTheme: 'light' | 'dark') {
      theme.value = newTheme
    }

    function setPrimaryColor(color: string) {
      primaryColor.value = color
    }

    function setLayoutMode(mode: 'default' | 'top' | 'mix' | 'single') {
      layoutMode.value = mode
      // Reset collapse state when switching modes
      sidebarCollapsed.value = false
    }

    function toggleSidebar() {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }

    function toggleSettingsDrawer() {
      settingsDrawerOpen.value = !settingsDrawerOpen.value
    }

    function toggleTagsView() {
      showTagsView.value = !showTagsView.value
    }

    return {
      theme,
      primaryColor,
      layoutMode,
      sidebarWidth,
      sidebarCollapsed,
      settingsDrawerOpen,
      showTagsView,
      toggleTheme,
      setTheme,
      setPrimaryColor,
      setLayoutMode,
      toggleSidebar,
      toggleSettingsDrawer,
      toggleTagsView,
    }
  },
  {
    persist: {
      key: 'settings',
      storage: localStorage,
      pick: [
        'theme',
        'primaryColor',
        'layoutMode',
        'sidebarWidth',
        'sidebarCollapsed',
        'showTagsView',
      ],
    },
  },
)
