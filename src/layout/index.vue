<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import AppMain from './components/AppMain.vue'
import Navbar from './components/Navbar.vue'
import Settings from './components/Settings/index.vue'
import Sidebar from './components/Sidebar/index.vue'
import TagsView from './components/TagsView/index.vue'

const settingsStore = useSettingsStore()
</script>

<template>
  <div
    class="flex h-screen overflow-hidden bg-gray-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300"
  >
    <Sidebar v-if="settingsStore.layoutMode !== 'top'" />
    <div class="relative flex flex-1 flex-col overflow-hidden">
      <Navbar />
      <TagsView />
      <AppMain />
    </div>
    <Settings />
  </div>
</template>
