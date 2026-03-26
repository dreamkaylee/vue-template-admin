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
          <circle cx="144" cy="112" r="96" class="fill-danger/5 dark:fill-danger/10" />
          <circle cx="144" cy="112" r="64" class="fill-danger/8 dark:fill-danger/15" />

          <!-- Server body -->
          <rect
            x="96"
            y="48"
            width="96"
            height="128"
            rx="10"
            class="fill-white dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="2"
          />

          <!-- Server lines -->
          <line
            x1="112"
            y1="68"
            x2="176"
            y2="68"
            class="stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="1.5"
          />
          <line
            x1="112"
            y1="88"
            x2="176"
            y2="88"
            class="stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="1.5"
          />
          <line
            x1="112"
            y1="108"
            x2="176"
            y2="108"
            class="stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="1.5"
          />
          <line
            x1="112"
            y1="128"
            x2="176"
            y2="128"
            class="stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="1.5"
          />
          <line
            x1="112"
            y1="148"
            x2="176"
            y2="148"
            class="stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="1.5"
          />

          <!-- Status lights -->
          <circle cx="120" cy="78" r="4" class="fill-success" />
          <circle cx="120" cy="98" r="4" class="fill-success" />
          <circle cx="120" cy="118" r="4" class="fill-danger animate-pulse" />
          <circle cx="120" cy="138" r="4" class="fill-success" />

          <!-- Error symbol -->
          <circle cx="160" cy="78" r="10" class="fill-danger/10 dark:fill-danger/20" />
          <line
            x1="155"
            y1="73"
            x2="165"
            y2="83"
            class="stroke-danger"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <line
            x1="165"
            y1="73"
            x2="155"
            y2="83"
            class="stroke-danger"
            stroke-width="2.5"
            stroke-linecap="round"
          />

          <!-- Warning icon -->
          <circle cx="160" cy="138" r="10" class="fill-warning/10 dark:fill-warning/20" />
          <text
            x="160"
            y="143"
            text-anchor="middle"
            class="fill-warning dark:fill-warning"
            style="font-size: 14px; font-weight: 700"
          >
            !
          </text>

          <!-- Smoke/error lines -->
          <path
            d="M130 44 C132 36 128 30 130 22"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
            fill="none"
            opacity="0.6"
          />
          <path
            d="M144 40 C146 32 142 26 144 18"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
            fill="none"
            opacity="0.8"
          />
          <path
            d="M158 44 C160 36 156 30 158 22"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
            fill="none"
            opacity="0.6"
          />

          <!-- Decorative elements -->
          <circle cx="72" cy="72" r="4" class="fill-danger/30 dark:fill-danger/50" />
          <circle cx="216" cy="72" r="4" class="fill-danger/30 dark:fill-danger/50" />
          <circle cx="64" cy="152" r="3" class="fill-accent/30 dark:fill-accent/50" />
          <circle cx="224" cy="152" r="3" class="fill-accent/30 dark:fill-accent/50" />

          <!-- Gear icons -->
          <circle
            cx="76"
            cy="120"
            r="8"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            fill="none"
          />
          <circle cx="76" cy="120" r="3" class="fill-neutral-300 dark:fill-neutral-600" />
          <circle
            cx="212"
            cy="120"
            r="8"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            fill="none"
          />
          <circle cx="212" cy="120" r="3" class="fill-neutral-300 dark:fill-neutral-600" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-neutral-900 dark:text-neutral-100">服务器错误</h1>
      <p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
        抱歉，服务器内部出现错误，请稍后重试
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
