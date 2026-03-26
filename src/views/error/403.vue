<script setup lang="ts">
  import { useRouter } from 'vue-router'

  const router = useRouter()

  function goHome() {
    router.push('/')
  }

  function goBack() {
    router.back()
  }
</script>

<template>
  <div
    class="flex h-screen items-center justify-center bg-white dark:bg-neutral-950 transition-colors duration-300"
  >
    <div class="text-center px-6">
      <!-- SVG Illustration -->
      <div class="relative mx-auto mb-8 w-72 h-56">
        <svg
          viewBox="0 0 288 224"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="w-full h-full"
        >
          <!-- Background circles -->
          <circle cx="144" cy="112" r="96" class="fill-warning/5 dark:fill-warning/10" />
          <circle cx="144" cy="112" r="64" class="fill-warning/8 dark:fill-warning/15" />

          <!-- Shield -->
          <path
            d="M144 40 L196 60 V120 C196 160 144 192 144 192 C144 192 92 160 92 120 V60 Z"
            class="fill-white dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="2"
          />

          <!-- Shield inner border -->
          <path
            d="M144 52 L188 68 V118 C188 152 144 180 144 180 C144 180 100 152 100 118 V68 Z"
            class="fill-neutral-50 dark:fill-neutral-850 stroke-neutral-100 dark:stroke-neutral-750"
            stroke-width="1"
          />

          <!-- Lock icon -->
          <rect
            x="126"
            y="100"
            width="36"
            height="32"
            rx="4"
            class="fill-warning dark:fill-warning"
          />
          <path
            d="M132 100 V90 C132 80 138 74 144 74 C150 74 156 80 156 90 V100"
            class="stroke-warning dark:stroke-warning"
            stroke-width="4"
            stroke-linecap="round"
            fill="none"
          />
          <circle cx="144" cy="114" r="5" class="fill-white dark:fill-neutral-800" />
          <rect
            x="142"
            y="114"
            width="4"
            height="8"
            rx="1"
            class="fill-white dark:fill-neutral-800"
          />

          <!-- X mark on lock -->
          <line
            x1="136"
            y1="108"
            x2="152"
            y2="124"
            class="stroke-white dark:stroke-neutral-800"
            stroke-width="3"
            stroke-linecap="round"
          />
          <line
            x1="152"
            y1="108"
            x2="136"
            y2="124"
            class="stroke-white dark:stroke-neutral-800"
            stroke-width="3"
            stroke-linecap="round"
          />

          <!-- Decorative elements -->
          <circle cx="80" cy="64" r="4" class="fill-warning/30 dark:fill-warning/50" />
          <circle cx="208" cy="64" r="4" class="fill-warning/30 dark:fill-warning/50" />
          <circle cx="68" cy="144" r="3" class="fill-accent/30 dark:fill-accent/50" />
          <circle cx="220" cy="144" r="3" class="fill-accent/30 dark:fill-accent/50" />

          <!-- Warning triangles -->
          <path d="M72 100 L78 90 L84 100 Z" class="fill-warning/20 dark:fill-warning/30" />
          <path d="M204 100 L210 90 L216 100 Z" class="fill-warning/20 dark:fill-warning/30" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-neutral-900 dark:text-neutral-100">访问被拒绝</h1>
      <p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
        抱歉，您没有权限访问该页面，请联系管理员
      </p>

      <div class="mt-8 flex justify-center gap-3">
        <button
          @click="goBack"
          class="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 hover:shadow-md active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-750 dark:hover:border-neutral-600"
        >
          返回上一页
        </button>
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
