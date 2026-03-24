<script setup lang="ts">
  import { onMounted, ref } from 'vue'

  const cards = [
    {
      label: 'Total Sales',
      value: '$124,592',
      change: '+12.5%',
      isPositive: true
    },
    {
      label: 'Active Orders',
      value: '452',
      change: '+8.2%',
      isPositive: true
    },
    {
      label: 'New Customers',
      value: '1,205',
      change: '-2.1%',
      isPositive: false
    }
  ]

  const isMounted = ref(false)

  onMounted(() => {
    requestAnimationFrame(() => {
      isMounted.value = true
    })
  })
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-6 dashboard-title" :class="{ 'is-visible': isMounted }">
      Dashboard
    </h1>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div
        v-for="(card, index) in cards"
        :key="card.label"
        class="dashboard-card bg-white dark:bg-neutral-800 p-6 rounded-xl shadow-sm border border-neutral-100 dark:border-neutral-700 cursor-pointer"
        :class="{ 'is-visible': isMounted }"
        :style="{ '--card-delay': `${index * 100 + 150}ms` }"
      >
        <div class="text-neutral-500 dark:text-neutral-400 text-sm mb-1">
          {{ card.label }}
        </div>
        <div class="text-3xl font-bold">{{ card.value }}</div>
        <div
          class="text-sm mt-2 flex items-center"
          :class="card.isPositive ? 'text-green-500' : 'text-red-500'"
        >
          <span class="mr-1">{{ card.isPositive ? '↑' : '↓' }}</span>
          {{ card.change }} vs last month
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .dashboard-title {
    opacity: 0;
    transform: translateY(12px);
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .dashboard-title.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  .dashboard-card {
    opacity: 0;
    transform: translateY(16px);
    transition: all 0.45s cubic-bezier(0.4, 0, 0.2, 1);
    transition-delay: var(--card-delay, 0ms);
  }

  .dashboard-card.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  .dashboard-card:hover {
    transform: translateY(-2px);
    box-shadow:
      0 8px 25px -5px rgba(0, 0, 0, 0.1),
      0 4px 10px -6px rgba(0, 0, 0, 0.1);
  }

  .dark .dashboard-card:hover {
    box-shadow:
      0 8px 25px -5px rgba(0, 0, 0, 0.3),
      0 4px 10px -6px rgba(0, 0, 0, 0.2);
  }

  @media (prefers-reduced-motion: reduce) {
    .dashboard-title,
    .dashboard-card {
      opacity: 1;
      transform: none;
      transition-duration: 0.01ms !important;
    }
  }
</style>
