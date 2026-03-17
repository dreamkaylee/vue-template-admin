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
  },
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
}
</style>
