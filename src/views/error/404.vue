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
          <circle cx="144" cy="112" r="96" class="fill-primary/5 dark:fill-primary/10" />
          <circle cx="144" cy="112" r="64" class="fill-primary/8 dark:fill-primary/15" />

          <!-- 404 Text -->
          <text
            x="144"
            y="130"
            text-anchor="middle"
            class="fill-primary/20 dark:fill-primary/30"
            style="font-size: 100px; font-weight: 900; font-family: 'Inter', sans-serif"
          >
            404
          </text>

          <!-- Broken page icon -->
          <rect
            x="108"
            y="56"
            width="72"
            height="96"
            rx="8"
            class="fill-white dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="2"
          />
          <line
            x1="124"
            y1="80"
            x2="164"
            y2="80"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line
            x1="124"
            y1="92"
            x2="156"
            y2="92"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line
            x1="124"
            y1="104"
            x2="148"
            y2="104"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
          />

          <!-- Crack line -->
          <path
            d="M144 56 L140 72 L148 84 L142 100 L146 120 L144 152"
            class="stroke-danger dark:stroke-danger"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
            stroke-dasharray="4 3"
          />

          <!-- Question mark -->
          <circle cx="144" cy="148" r="14" class="fill-primary dark:fill-primary" />
          <text
            x="144"
            y="154"
            text-anchor="middle"
            class="fill-white dark:fill-white"
            style="font-size: 16px; font-weight: 700; font-family: 'Inter', sans-serif"
          >
            ?
          </text>

          <!-- Decorative dots -->
          <circle cx="80" cy="72" r="4" class="fill-primary/30 dark:fill-primary/50" />
          <circle cx="208" cy="72" r="4" class="fill-primary/30 dark:fill-primary/50" />
          <circle cx="72" cy="152" r="3" class="fill-accent/30 dark:fill-accent/50" />
          <circle cx="216" cy="152" r="3" class="fill-accent/30 dark:fill-accent/50" />

          <!-- Small shapes -->
          <rect
            x="60"
            y="100"
            width="12"
            height="12"
            rx="2"
            class="fill-warning/20 dark:fill-warning/30"
            transform="rotate(15 66 106)"
          />
          <rect
            x="216"
            y="100"
            width="12"
            height="12"
            rx="2"
            class="fill-danger/20 dark:fill-danger/30"
            transform="rotate(-15 222 106)"
          />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-neutral-900 dark:text-neutral-100">页面不存在</h1>
      <p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
        抱歉，您访问的页面不存在或已被移除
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
