<script setup lang="ts">
  import { Icon } from '@iconify/vue'

  defineProps<{
    visible: boolean
  }>()

  const emit = defineEmits<{
    confirm: []
    cancel: []
  }>()

  function handleOverlayClick(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('logout-overlay')) {
      emit('cancel')
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      emit('cancel')
    }
  }
</script>

<template>
  <Teleport to="body">
    <Transition name="overlay">
      <div
        v-if="visible"
        class="logout-overlay fixed inset-0 z-999 flex items-center justify-center bg-black/30 backdrop-blur-sm dark:bg-black/50"
        @click="handleOverlayClick"
        @keydown="handleKeydown"
      >
        <Transition name="modal" appear>
          <div
            v-if="visible"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            aria-describedby="logout-desc"
            class="logout-modal w-95 max-w-[calc(100vw-32px)] rounded-[20px] border border-black/6 bg-white/95 p-0 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.15),0_0_0_1px_rgba(255,255,255,0.5)_inset] backdrop-blur-xl dark:border-white/8 dark:bg-neutral-900/95 dark:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)_inset]"
          >
            <div class="flex flex-col items-center px-8 pb-7 pt-9 text-center">
              <div class="mb-5">
                <div
                  class="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-red-50 to-red-100 shadow-[0_4px_12px_rgba(239,68,68,0.15)] dark:from-red-500/15 dark:to-red-500/8 dark:shadow-[0_4px_12px_rgba(239,68,68,0.1)]"
                >
                  <Icon icon="mdi:logout-variant" class="h-7 w-7 text-red-500 dark:text-red-400" />
                </div>
              </div>

              <h3
                id="logout-title"
                class="mb-2 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100"
              >
                退出登录
              </h3>

              <p
                id="logout-desc"
                class="mb-7 max-w-70 text-sm leading-relaxed text-slate-500 dark:text-slate-400"
              >
                确定要退出当前账号吗？退出后需要重新登录才能继续使用。
              </p>

              <div class="flex w-full gap-2.5">
                <button
                  @click="emit('cancel')"
                  class="h-11 flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-600 outline-none transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 focus-visible:border-indigo-500 focus-visible:shadow-[0_0_0_3px_rgba(79,70,229,0.2)] active:bg-slate-100 dark:border-white/10 dark:bg-white/6 dark:text-slate-400 dark:hover:border-white/15 dark:hover:bg-white/10 dark:hover:text-slate-200 dark:focus-visible:border-red-400 dark:focus-visible:shadow-[0_0_0_3px_rgba(248,113,113,0.2)]"
                >
                  取消
                </button>
                <button
                  @click="emit('confirm')"
                  class="h-11 flex-1 cursor-pointer rounded-xl border-0 bg-linear-to-b from-red-500 to-red-600 text-sm font-medium text-white shadow-[0_2px_8px_rgba(239,68,68,0.3)] outline-none transition-all duration-200 hover:from-red-600 hover:to-red-700 hover:shadow-[0_4px_16px_rgba(239,68,68,0.4)] hover:-translate-y-px focus-visible:shadow-[0_0_0_3px_rgba(239,68,68,0.3),0_4px_16px_rgba(239,68,68,0.4)] active:from-red-700 active:to-red-800 active:translate-y-0 active:shadow-[0_2px_8px_rgba(239,68,68,0.3)] dark:from-red-500 dark:to-red-600 dark:shadow-[0_2px_8px_rgba(239,68,68,0.25)] dark:hover:from-red-400 dark:hover:to-red-500 dark:hover:shadow-[0_4px_16px_rgba(239,68,68,0.35)] dark:focus-visible:shadow-[0_0_0_3px_rgba(239,68,68,0.25),0_4px_16px_rgba(239,68,68,0.35)]"
                >
                  确认退出
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
  .overlay-enter-active {
    transition: opacity 0.25s ease-out;
  }

  .overlay-leave-active {
    transition: opacity 0.2s ease-in;
  }

  .overlay-enter-from,
  .overlay-leave-to {
    opacity: 0;
  }

  .modal-enter-active {
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .modal-leave-active {
    transition: all 0.2s cubic-bezier(0.4, 0, 1, 1);
  }

  .modal-enter-from {
    opacity: 0;
    transform: scale(0.92) translateY(8px);
  }

  .modal-leave-to {
    opacity: 0;
    transform: scale(0.96) translateY(4px);
  }

  @media (prefers-reduced-motion: reduce) {
    .overlay-enter-active,
    .overlay-leave-active,
    .modal-enter-active,
    .modal-leave-active {
      transition-duration: 0.01ms !important;
    }
  }
</style>
