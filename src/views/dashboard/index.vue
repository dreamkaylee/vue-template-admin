<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Dashboard</h1>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div
        class="bg-white dark:bg-neutral-800 p-6 rounded-xl shadow-sm border border-neutral-100 dark:border-neutral-700"
      >
        <div class="text-neutral-500 dark:text-neutral-400 text-sm mb-1">Total Sales</div>
        <div class="text-3xl font-bold">$124,592</div>
        <div class="text-green-500 text-sm mt-2 flex items-center">
          <span class="mr-1">↑</span> 12.5% vs last month
        </div>
      </div>
      <div
        class="bg-white dark:bg-neutral-800 p-6 rounded-xl shadow-sm border border-neutral-100 dark:border-neutral-700"
      >
        <div class="text-neutral-500 dark:text-neutral-400 text-sm mb-1">Active Orders</div>
        <div class="text-3xl font-bold">452</div>
        <div class="text-green-500 text-sm mt-2 flex items-center">
          <span class="mr-1">↑</span> 8.2% vs last month
        </div>
      </div>
      <div
        class="bg-white dark:bg-neutral-800 p-6 rounded-xl shadow-sm border border-neutral-100 dark:border-neutral-700"
      >
        <div class="text-neutral-500 dark:text-neutral-400 text-sm mb-1">New Customers</div>
        <div class="text-3xl font-bold">1,205</div>
        <div class="text-red-500 text-sm mt-2 flex items-center">
          <span class="mr-1">↓</span> 2.1% vs last month
        </div>
      </div>
    </div>
  </div>
</template>
