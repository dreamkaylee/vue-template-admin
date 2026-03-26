<script setup lang="ts">
  import { Icon } from '@iconify/vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()

  withDefaults(
    defineProps<{
      title?: string
      description?: string
      icon?: string
    }>(),
    {
      title: '功能开发中',
      description: '该功能正在紧张开发中，敬请期待',
      icon: 'mdi:tools'
    }
  )

  function goHome() {
    router.push('/')
  }
</script>

<template>
  <div
    class="flex h-[calc(100vh-3.5rem-3rem)] items-center justify-center bg-white dark:bg-neutral-950 transition-colors duration-300"
  >
    <div class="text-center px-6">
      <!-- SVG Illustration -->
      <div class="relative mx-auto mb-8 w-64 h-48">
        <svg
          viewBox="0 0 256 192"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-full"
        >
          <!-- Background circles -->
          <circle cx="128" cy="96" r="80" class="fill-primary/5 dark:fill-primary/10" />
          <circle cx="128" cy="96" r="52" class="fill-primary/8 dark:fill-primary/15" />

          <!-- Construction board -->
          <rect
            x="72"
            y="48"
            width="112"
            height="80"
            rx="8"
            class="fill-white dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="2"
          />

          <!-- Grid lines on board -->
          <line
            x1="88"
            y1="72"
            x2="168"
            y2="72"
            class="stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />
          <line
            x1="88"
            y1="88"
            x2="168"
            y2="88"
            class="stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />
          <line
            x1="88"
            y1="104"
            x2="168"
            y2="104"
            class="stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />
          <line
            x1="112"
            y1="56"
            x2="112"
            y2="120"
            class="stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />
          <line
            x1="144"
            y1="56"
            x2="144"
            y2="120"
            class="stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />

          <!-- Gear (top-left) -->
          <circle
            cx="96"
            cy="72"
            r="8"
            class="stroke-primary dark:stroke-primary"
            stroke-width="2"
            fill="none"
          />
          <circle cx="96" cy="72" r="3" class="fill-primary dark:fill-primary" />
          <line
            x1="96"
            y1="62"
            x2="96"
            y2="60"
            class="stroke-primary dark:stroke-primary"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line
            x1="96"
            y1="82"
            x2="96"
            y2="84"
            class="stroke-primary dark:stroke-primary"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line
            x1="86"
            y1="72"
            x2="84"
            y2="72"
            class="stroke-primary dark:stroke-primary"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line
            x1="106"
            y1="72"
            x2="108"
            y2="72"
            class="stroke-primary dark:stroke-primary"
            stroke-width="2"
            stroke-linecap="round"
          />

          <!-- Wrench -->
          <path
            d="M140 92 C144 88 150 88 152 92 L156 96 C158 98 158 102 156 104 L148 100 Z"
            class="fill-accent/60 dark:fill-accent/80"
          />
          <circle
            cx="144"
            cy="100"
            r="3"
            class="stroke-accent dark:stroke-accent"
            stroke-width="1.5"
            fill="none"
          />

          <!-- Hammer -->
          <rect
            x="100"
            y="96"
            width="24"
            height="6"
            rx="2"
            class="fill-neutral-300 dark:fill-neutral-600"
            transform="rotate(-30 112 99)"
          />
          <rect
            x="116"
            y="88"
            width="14"
            height="10"
            rx="2"
            class="fill-primary/40 dark:fill-primary/60"
            transform="rotate(-30 123 93)"
          />

          <!-- Progress bar -->
          <rect
            x="88"
            y="108"
            width="80"
            height="6"
            rx="3"
            class="fill-neutral-100 dark:fill-neutral-700"
          />
          <rect
            x="88"
            y="108"
            width="48"
            height="6"
            rx="3"
            class="fill-primary/40 dark:fill-primary/60"
          />
          <circle cx="144" cy="111" r="4" class="fill-primary dark:fill-primary" />

          <!-- Decorative dots -->
          <circle cx="60" cy="64" r="4" class="fill-primary/30 dark:fill-primary/50" />
          <circle cx="196" cy="64" r="4" class="fill-primary/30 dark:fill-primary/50" />
          <circle cx="52" cy="136" r="3" class="fill-accent/30 dark:fill-accent/50" />
          <circle cx="204" cy="136" r="3" class="fill-accent/30 dark:fill-accent/50" />

          <!-- Small shapes -->
          <rect
            x="56"
            y="96"
            width="10"
            height="10"
            rx="2"
            class="fill-warning/20 dark:fill-warning/30"
            transform="rotate(15 61 101)"
          />
          <rect
            x="190"
            y="96"
            width="10"
            height="10"
            rx="2"
            class="fill-success/20 dark:fill-success/30"
            transform="rotate(-15 195 101)"
          />

          <!-- Stars -->
          <path
            d="M68 128 L70 124 L72 128 L68 126 L72 126 Z"
            class="fill-warning/40 dark:fill-warning/60"
          />
          <path
            d="M186 56 L188 52 L190 56 L186 54 L190 54 Z"
            class="fill-warning/40 dark:fill-warning/60"
          />
        </svg>
      </div>

      <!-- Icon badge -->
      <div
        class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 dark:bg-primary/15"
      >
        <Icon :icon="icon" class="h-6 w-6 text-primary dark:text-primary" />
      </div>

      <h1 class="text-xl font-bold text-neutral-900 dark:text-neutral-100">{{ title }}</h1>
      <p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
        {{ description }}
      </p>

      <div class="mt-8">
        <button
          @click="goHome"
          class="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30 active:scale-[0.98] dark:shadow-primary/20"
        >
          回到首页
        </button>
      </div>
    </div>
  </div>
</template>
