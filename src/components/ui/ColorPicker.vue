<script setup lang="ts">
import Pickr from '@simonwep/pickr'
import '@simonwep/pickr/dist/themes/nano.min.css'
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
  theme: {
    type: String, // 'classic' | 'monolith' | 'nano'
    default: 'nano',
  },
})

const emit = defineEmits(['update:modelValue', 'change', 'save'])

const pickrRef = ref<HTMLElement | null>(null)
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
          save: false,
        },
      },
      i18n: {
        'btn:save': '保存',
        'btn:cancel': '取消',
        'btn:clear': '清除',
      },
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
  { immediate: true },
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

<style>
/*
  Inject CSS variable directly to :root so that pickr (which might be appended to body)
  can access it anywhere in the DOM. We'll handle this in the parent component or via a watcher.
*/

/* Customize Pickr Button to match our design */
.pickr {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
}

.pickr .pcr-button {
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

/* Hide the default preview background since we use opacity 0 */
.pickr .pcr-button::after {
  display: none !important;
}

.pickr .pcr-button::before {
  display: none !important;
}

.pcr-app {
  z-index: 9999 !important;
  pointer-events: auto !important;
}

/* Custom styles for Pickr interaction buttons (HEXA/RGBA) */
.pcr-app .pcr-interaction .pcr-type.active {
  background: var(--pickr-theme-color) !important;
  color: white !important;
}
</style>
