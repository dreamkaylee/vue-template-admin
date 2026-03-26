<script setup lang="ts">
  import { useRouter } from 'vue-router'

  const router = useRouter()

  function goHome() {
    router.push('/')
  }

  function goLogin() {
    router.push('/login')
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

          <!-- Door frame -->
          <rect
            x="104"
            y="44"
            width="80"
            height="120"
            rx="6"
            class="fill-white dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700"
            stroke-width="2"
          />

          <!-- Door panels -->
          <rect
            x="114"
            y="54"
            width="28"
            height="46"
            rx="3"
            class="fill-neutral-50 dark:fill-neutral-750 stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />
          <rect
            x="146"
            y="54"
            width="28"
            height="46"
            rx="3"
            class="fill-neutral-50 dark:fill-neutral-750 stroke-neutral-100 dark:stroke-neutral-700"
            stroke-width="1"
          />

          <!-- Door handle -->
          <circle cx="160" cy="128" r="4" class="fill-neutral-300 dark:fill-neutral-600" />

          <!-- Lock -->
          <rect
            x="130"
            y="108"
            width="28"
            height="24"
            rx="4"
            class="fill-danger dark:fill-danger"
          />
          <path
            d="M136 108 V100 C136 92 140 88 144 88 C148 88 152 92 152 100 V108"
            class="stroke-danger dark:stroke-danger"
            stroke-width="3.5"
            stroke-linecap="round"
            fill="none"
          />
          <circle cx="144" cy="118" r="3.5" class="fill-white dark:fill-neutral-800" />
          <rect
            x="142.5"
            y="118"
            width="3"
            height="6"
            rx="1"
            class="fill-white dark:fill-neutral-800"
          />

          <!-- X mark overlay -->
          <circle cx="144" cy="116" r="36" class="fill-danger/8 dark:fill-danger/12" />
          <line
            x1="128"
            y1="100"
            x2="160"
            y2="132"
            class="stroke-danger/60 dark:stroke-danger/70"
            stroke-width="4"
            stroke-linecap="round"
          />
          <line
            x1="160"
            y1="100"
            x2="128"
            y2="132"
            class="stroke-danger/60 dark:stroke-danger/70"
            stroke-width="4"
            stroke-linecap="round"
          />

          <!-- Key broken -->
          <circle
            cx="76"
            cy="128"
            r="10"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            fill="none"
          />
          <circle cx="76" cy="128" r="4" class="fill-neutral-300 dark:fill-neutral-600" />
          <line
            x1="86"
            y1="128"
            x2="100"
            y2="128"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
            stroke-dasharray="3 3"
          />
          <line
            x1="96"
            y1="128"
            x2="96"
            y2="134"
            class="stroke-neutral-300 dark:stroke-neutral-600"
            stroke-width="2"
            stroke-linecap="round"
          />

          <!-- Person silhouette -->
          <circle cx="216" cy="92" r="10" class="fill-neutral-200 dark:fill-neutral-700" />
          <path
            d="M198 140 C198 124 206 116 216 116 C226 116 234 124 234 140"
            class="fill-neutral-200 dark:fill-neutral-700"
          />

          <!-- Decorative elements -->
          <circle cx="80" cy="64" r="4" class="fill-danger/30 dark:fill-danger/50" />
          <circle cx="208" cy="64" r="4" class="fill-danger/30 dark:fill-danger/50" />
          <circle cx="64" cy="160" r="3" class="fill-accent/30 dark:fill-accent/50" />
          <circle cx="224" cy="160" r="3" class="fill-accent/30 dark:fill-accent/50" />

          <!-- Exclamation triangles -->
          <path d="M68 94 L74 84 L80 94 Z" class="fill-warning/20 dark:fill-warning/30" />
          <path d="M208 156 L214 146 L220 156 Z" class="fill-warning/20 dark:fill-warning/30" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-neutral-900 dark:text-neutral-100">未授权访问</h1>
      <p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
        您的登录状态已过期，请重新登录
      </p>

      <div class="mt-8 flex justify-center gap-3">
        <button
          @click="goHome"
          class="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:bg-neutral-50 hover:shadow-md active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-750 dark:hover:border-neutral-600"
        >
          回到首页
        </button>
        <button
          @click="goLogin"
          class="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30 active:scale-[0.98] dark:shadow-primary/20"
        >
          重新登录
        </button>
      </div>
    </div>
  </div>
</template>
