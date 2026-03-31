<script setup lang="ts">
  import { addCollection } from '@iconify/vue'
  import { Icon } from '@iconify/vue'
  import { computed, ref, watch } from 'vue'

  defineOptions({ name: 'IconifyOffline' })

  type CollectionName = 'mdi'

  const props = defineProps<{
    icon: string
    width?: string | number
    height?: string | number
    class?: string
  }>()

  const isReady = ref(false)

  const prefix = computed(() => props.icon.split(':')[0])

  const loadedCollections = new Set<string>()

  const collections: Record<CollectionName, () => Promise<{ default: unknown }>> = {
    mdi: () => import('@iconify-json/mdi/icons.json')
  }

  const loadCollection = async (pf: string): Promise<boolean> => {
    if (loadedCollections.has(pf)) return true

    const importFn = collections[pf as CollectionName]
    if (!importFn) {
      console.warn(`Unsupported icon collection: ${pf}`)
      return false
    }

    try {
      const iconSet = (await importFn()).default as Parameters<typeof addCollection>[0]
      addCollection(iconSet)
      loadedCollections.add(pf)
      return true
    } catch (e) {
      console.error(`Failed to load icon collection: ${pf}`, e)
      return false
    }
  }

  watch(
    () => props.icon,
    async () => {
      const pf = prefix.value
      if (!pf) return

      isReady.value = false
      isReady.value = await loadCollection(pf)
    },
    { immediate: true }
  )
</script>

<template>
  <Icon
    v-if="isReady"
    :icon="icon"
    :width="width || '1em'"
    :height="height || '1em'"
    :class="props.class"
  />
  <span
    v-else
    :style="{
      width: width || '1em',
      height: height || '1em',
      display: 'inline-block'
    }"
  />
</template>
