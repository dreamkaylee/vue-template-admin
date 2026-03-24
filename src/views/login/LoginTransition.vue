<script setup lang="ts">
  import { onMounted, ref } from 'vue'

  const emit = defineEmits<{
    navigate: []
  }>()

  const showCheckmark = ref(false)
  const showText = ref(false)
  const isExiting = ref(false)

  onMounted(() => {
    setTimeout(() => {
      showCheckmark.value = true
    }, 200)

    setTimeout(() => {
      showText.value = true
    }, 500)

    setTimeout(() => {
      emit('navigate')
    }, 1200)

    setTimeout(() => {
      isExiting.value = true
    }, 2400)
  })
</script>

<template>
  <Teleport to="body">
    <div class="login-transition-overlay" :class="{ 'is-exiting': isExiting }">
      <div class="login-transition-content">
        <div class="login-transition-icon" :class="{ 'is-visible': showCheckmark }">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="checkmark-svg"
          >
            <path class="checkmark-path" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <Transition name="text-fade">
          <div v-if="showText" class="login-transition-text">
            <p class="login-transition-title">登录成功</p>
            <p class="login-transition-subtitle">正在进入工作台...</p>
          </div>
        </Transition>

        <div class="login-transition-loader">
          <div class="login-transition-loader-bar"></div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  .login-transition-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--login-bg, #0f172a);
    animation: overlay-enter 0.3s ease-out;
  }

  .login-transition-overlay.is-exiting {
    animation: overlay-exit 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }

  @keyframes overlay-enter {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes overlay-exit {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  .login-transition-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }

  .login-transition-icon {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(
      135deg,
      var(--color-primary, #6366f1),
      var(--color-accent, #8b5cf6)
    );
    box-shadow: 0 0 40px color-mix(in srgb, var(--color-primary, #6366f1) 40%, transparent);
    opacity: 0;
    transform: scale(0.5);
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .login-transition-icon.is-visible {
    opacity: 1;
    transform: scale(1);
  }

  .checkmark-svg {
    width: 36px;
    height: 36px;
    color: white;
  }

  .checkmark-path {
    stroke-dasharray: 30;
    stroke-dashoffset: 30;
    animation: draw-check 0.5s ease-out 0.2s forwards;
  }

  @keyframes draw-check {
    to {
      stroke-dashoffset: 0;
    }
  }

  .login-transition-text {
    text-align: center;
  }

  .login-transition-title {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--login-text, #f8fafc);
    margin-bottom: 0.5rem;
    letter-spacing: 0.025em;
  }

  .login-transition-subtitle {
    font-size: 0.875rem;
    color: var(--login-text-muted, #94a3b8);
  }

  .text-fade-enter-active {
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .text-fade-enter-from {
    opacity: 0;
    transform: translateY(8px);
  }

  .login-transition-loader {
    width: 120px;
    height: 3px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 999px;
    overflow: hidden;
    margin-top: 0.5rem;
  }

  .login-transition-loader-bar {
    width: 0;
    height: 100%;
    background: linear-gradient(90deg, var(--color-primary, #6366f1), var(--color-accent, #8b5cf6));
    border-radius: 999px;
    animation: loader-progress 1.8s ease-out 0.3s forwards;
  }

  @keyframes loader-progress {
    to {
      width: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .login-transition-overlay,
    .login-transition-overlay.is-exiting {
      animation-duration: 0.01ms !important;
    }

    .login-transition-icon {
      opacity: 1;
      transform: none;
      transition-duration: 0.01ms !important;
    }

    .checkmark-path {
      animation-duration: 0.01ms !important;
    }

    .login-transition-loader-bar {
      animation-duration: 0.01ms !important;
    }

    .text-fade-enter-active {
      transition-duration: 0.01ms !important;
    }
  }
</style>
