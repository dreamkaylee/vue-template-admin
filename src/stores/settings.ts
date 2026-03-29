import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useSettingsStore = defineStore(
  'settings',
  () => {
    // Theme Configuration
    const theme = ref<'light' | 'dark'>('light')
    const primaryColor = ref('#4f46e5') // Indigo (Default from Settings component)
    const menuStyle = ref<'dark' | 'white' | 'klein' | 'fantasy'>('dark') // Navigation style
    const layoutMode = ref<'default' | 'top' | 'mix' | 'single'>('default') // 'default' for left double sidebar, 'single' for accordion
    const sidebarWidth = ref(260)
    const sidebarCollapsed = ref(false)
    const settingsDrawerOpen = ref(false)
    const showTagsView = ref(false)
    const showFooter = ref(false)
    const grayMode = ref(false)
    const pageTransition = ref('fade')
    const footerLayout = ref<'static' | 'fixed'>('static')
    const footerContentMode = ref<'normal' | 'centered'>('normal')
    const sidebarAccordion = ref(true)
    const showBreadcrumb = ref(false)

    // Watchers for persistence and side effects
    watch(
      theme,
      (newTheme, oldTheme) => {
        // Skip initialization phase by only reacting to real changes
        if (newTheme === oldTheme) return
        if (newTheme === 'dark') {
          document.documentElement.classList.add('dark')
          menuStyle.value = 'dark' // Force dark menu style in dark mode
        } else {
          document.documentElement.classList.remove('dark')
          menuStyle.value = 'white' // Default to white menu style in light mode
        }
      },
      { immediate: true } // 添加 immediate 确保 DOM 初始状态同步
    )

    watch(
      grayMode,
      (newVal) => {
        if (newVal) {
          document.documentElement.classList.add('gray-mode')
        } else {
          document.documentElement.classList.remove('gray-mode')
        }
      },
      { immediate: true }
    )

    watch(
      primaryColor,
      (newColor) => {
        document.documentElement.style.setProperty('--color-primary', newColor)
      },
      { immediate: true }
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

    function setMenuStyle(style: 'dark' | 'white' | 'klein' | 'fantasy') {
      menuStyle.value = style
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

    function toggleGrayMode() {
      grayMode.value = !grayMode.value
    }

    function setPageTransition(transition: string) {
      pageTransition.value = transition
    }

    function toggleFooter() {
      showFooter.value = !showFooter.value
    }

    function setFooterLayout(layout: 'static' | 'fixed') {
      footerLayout.value = layout
    }

    function setFooterContentMode(mode: 'normal' | 'centered') {
      footerContentMode.value = mode
    }

    function toggleSidebarAccordion() {
      sidebarAccordion.value = !sidebarAccordion.value
    }

    function toggleBreadcrumb() {
      showBreadcrumb.value = !showBreadcrumb.value
    }

    return {
      theme,
      primaryColor,
      menuStyle,
      layoutMode,
      sidebarWidth,
      sidebarCollapsed,
      settingsDrawerOpen,
      showTagsView,
      showFooter,
      grayMode,
      pageTransition,
      footerLayout,
      footerContentMode,
      sidebarAccordion,
      showBreadcrumb,
      toggleTheme,
      setTheme,
      setPrimaryColor,
      setMenuStyle,
      setLayoutMode,
      toggleSidebar,
      toggleSettingsDrawer,
      toggleTagsView,
      toggleGrayMode,
      setPageTransition,
      toggleFooter,
      setFooterLayout,
      setFooterContentMode,
      toggleSidebarAccordion,
      toggleBreadcrumb
    }
  },
  {
    persist: {
      key: 'settings',
      storage: localStorage,
      pick: [
        'theme',
        'primaryColor',
        'menuStyle',
        'layoutMode',
        'sidebarWidth',
        'sidebarCollapsed',
        'showTagsView',
        'showFooter',
        'grayMode',
        'pageTransition',
        'footerLayout',
        'footerContentMode',
        'sidebarAccordion',
        'showBreadcrumb'
      ]
    }
  }
)
