<script setup lang="ts">
  import { useSettingsStore } from '@/stores/settings'

  const settingsStore = useSettingsStore()
  const currentYear = new Date().getFullYear()
</script>

<template>
  <footer
    class="flex h-12 w-full shrink-0 items-center border-t border-neutral-100 bg-white/80 px-6 backdrop-blur-sm transition-all dark:border-neutral-800 dark:bg-neutral-900/80"
    :class="[
      settingsStore.footerLayout === 'fixed' ? 'shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]' : '',
      settingsStore.footerContentMode === 'centered' ? 'justify-center' : 'justify-between'
    ]"
  >
    <div class="flex items-center gap-2">
      <span class="text-xs text-neutral-500 dark:text-neutral-400">
        &copy; {{ currentYear }} <span class="font-semibold text-primary">Vue Admin</span>. All
        rights reserved.
      </span>
    </div>

    <div v-if="settingsStore.footerContentMode === 'normal'" class="flex items-center gap-6">
      <a
        href="#"
        class="text-xs font-medium text-neutral-500 hover:text-primary transition-colors dark:text-neutral-400 dark:hover:text-primary"
      >
        Privacy
      </a>
      <a
        href="#"
        class="text-xs font-medium text-neutral-500 hover:text-primary transition-colors dark:text-neutral-400 dark:hover:text-primary"
      >
        Terms
      </a>
      <a
        href="#"
        class="text-xs font-medium text-neutral-500 hover:text-primary transition-colors dark:text-neutral-400 dark:hover:text-primary"
      >
        Help
      </a>
    </div>
  </footer>
</template>
