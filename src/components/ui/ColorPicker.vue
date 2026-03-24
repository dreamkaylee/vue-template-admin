<script setup lang="ts">
  import Pickr from '@simonwep/pickr'
  import '@simonwep/pickr/dist/themes/nano.min.css'
  import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'

  const props = defineProps({
    modelValue: {
      type: String,
      required: true
    },
    theme: {
      type: String, // 'classic' | 'monolith' | 'nano'
      default: 'nano'
    }
  })

  const emit = defineEmits(['update:modelValue', 'change', 'save'])

  const pickrRef = useTemplateRef<HTMLElement>('pickrRef')
  let pickrInstance: Pickr | null = null

  onMounted(() => {
    if (pickrRef.value) {
      pickrInstance = Pickr.create({
        el: pickrRef.value,
        theme: props.theme as 'nano' | 'classic' | 'monolith',
        default: props.modelValue,
        components: {
          preview: true,
          opacity: true,
          hue: true,
          interaction: {
            hex: true,
            rgba: true,
            hsla: false,
            hsva: false,
            cmyk: false,
            input: true,
            clear: false,
            save: false
          }
        },
        i18n: {
          'btn:save': '保存',
          'btn:cancel': '取消',
          'btn:clear': '清除'
        }
      })

      // The issue with format buttons (HEXA/RGBA) not working on first click
      // is often due to the internal input element not being properly initialized
      // or the event listeners not being bound to the dynamically updated DOM.
      // Instead of applyColor() which can trigger a save/close cycle, we just
      // force a re-render of the internal state without triggering events.
      pickrInstance.on('show', (color: Pickr.HSVaColor, instance: Pickr) => {
        // Re-apply the current color silently when showing to ensure
        // internal state (like which format button is active) is synced
        // with the DOM without triggering a 'save' event that closes the picker.
        setTimeout(() => {
          instance.setColor(instance.getColor().toHEXA().toString(), true)
        }, 10)
      })

      pickrInstance.on('change', (color: Pickr.HSVaColor) => {
        const hex = color.toHEXA().toString()
        emit('update:modelValue', hex)
        emit('change', hex)
      })

      pickrInstance.on('save', (color: Pickr.HSVaColor) => {
        const hex = color.toHEXA().toString()
        emit('save', hex)
        emit('update:modelValue', hex)
        pickrInstance?.hide()
      })
    }
  })

  watch(
    () => props.modelValue,
    (newVal) => {
      if (pickrInstance) {
        // Use silent update to prevent infinite loop
        pickrInstance.setColor(newVal, true)
      }
      // Update global css variable for pickr popup which is appended to body
      document.documentElement.style.setProperty('--pickr-theme-color', newVal)
    },
    { immediate: true }
  )

  onUnmounted(() => {
    if (pickrInstance) {
      pickrInstance.destroyAndRemove()
    }
  })
</script>

<template>
  <div class="color-picker-container relative w-full h-full">
    <div ref="pickrRef" class="w-full h-full"></div>
  </div>
</template>

<style scoped>
  /* Customize Pickr Button to match our design */
  :deep(.pickr) {
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
  }

  :deep(.pickr .pcr-button) {
    width: 100% !important;
    height: 100% !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    border: none !important;
    background: transparent !important;
    opacity: 0;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 20;
    cursor: pointer;
  }

  :deep(.pickr .pcr-button::after) {
    display: none !important;
  }

  :deep(.pickr .pcr-button::before) {
    display: none !important;
  }
</style>

<style>
  /* Global styles for Pickr popup (appended to body) */
  .pcr-app {
    z-index: 9999 !important;
    pointer-events: auto !important;
  }

  .pcr-app .pcr-interaction .pcr-type.active {
    background: var(--pickr-theme-color) !important;
    color: white !important;
  }

  /* Dark mode support for Pickr */
  .dark .pcr-app {
    background: #171717 !important;
    border: 1px solid #262626 !important;
    box-shadow:
      0 4px 6px -1px rgba(0, 0, 0, 0.5),
      0 2px 4px -1px rgba(0, 0, 0, 0.3) !important;
  }

  .dark .pcr-app .pcr-interaction input {
    background-color: #262626 !important;
    color: #f5f5f5 !important;
    border: 1px solid #404040 !important;
    box-shadow: none !important;
  }

  .dark .pcr-app .pcr-interaction input:focus {
    border-color: var(--pickr-theme-color) !important;
  }

  .dark .pcr-app .pcr-interaction .pcr-save,
  .dark .pcr-app .pcr-interaction .pcr-clear {
    background: #262626 !important;
    color: #f5f5f5 !important;
  }

  .dark .pcr-app .pcr-interaction .pcr-save:hover,
  .dark .pcr-app .pcr-interaction .pcr-clear:hover {
    background: #404040 !important;
  }
</style>
