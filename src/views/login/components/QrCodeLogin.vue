<script setup lang="ts">
  import { useQrCode } from '@/composables/useQrCode'
  import { useSettingsStore } from '@/stores/settings'
  import qrcodeVue from 'qrcode.vue'
  import { computed } from 'vue'

  const {
    qrStatus,
    qrCountdown,
    qrProgress,
    qrValue,
    initQrCode,
    refreshQrCode,
    simulateQrScan,
    clearQrTimers
  } = useQrCode()
  const settingsStore = useSettingsStore()

  const qrBg = computed(() => (settingsStore.theme === 'dark' ? '#171717' : '#ffffff'))
  const qrFg = computed(() => (settingsStore.theme === 'dark' ? '#e5e5e5' : '#171717'))

  function resetQrCode(): void {
    clearQrTimers()
    qrStatus.value = 'loading'
    qrCountdown.value = 120
    qrProgress.value = 100
    qrValue.value = ''
  }

  defineExpose({ initQrCode, resetQrCode })
</script>

<template>
  <div class="flex flex-col items-center space-y-5 py-2">
    <!-- QR Container -->
    <div
      class="qr-container relative w-52 h-52 rounded-3xl p-5 flex items-center justify-center"
      :class="{ 'qr-ready': qrStatus === 'ready' }"
    >
      <div
        class="w-full h-full"
        :style="{
          opacity: qrStatus === 'loading' ? 0 : qrStatus === 'expired' ? 0.3 : 1,
          transition: 'opacity 0.5s'
        }"
      >
        <qrcode-vue
          :value="qrValue"
          :size="168"
          level="H"
          :background="qrBg"
          :foreground="qrFg"
          class="w-full h-full"
        />
      </div>

      <!-- Scan overlay -->
      <div v-if="qrStatus === 'ready'" class="scan-overlay">
        <span class="corner corner-tl"></span>
        <span class="corner corner-tr"></span>
        <span class="corner corner-bl"></span>
        <span class="corner corner-br"></span>
        <div class="scan-line"></div>
      </div>

      <!-- Loading -->
      <Transition name="fade">
        <div v-if="qrStatus === 'loading'" class="state-overlay loading-overlay">
          <svg
            class="w-8 h-8 animate-login-spin"
            style="color: var(--color-primary)"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        </div>
      </Transition>
      <!-- Expired -->
      <Transition name="fade">
        <div v-if="qrStatus === 'expired'" class="state-overlay expired-overlay">
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center"
            style="background: var(--login-hover)"
          >
            <svg
              class="w-5 h-5"
              style="color: var(--login-text-muted)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
        </div>
      </Transition>
      <!-- Scanned -->
      <Transition name="fade">
        <div v-if="qrStatus === 'scanned'" class="state-overlay scanned-overlay">
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center"
            style="background: rgba(16, 185, 129, 0.15)"
          >
            <svg
              class="w-6 h-6"
              style="color: var(--color-success)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Status text -->
    <div class="text-center w-full max-w-[240px]">
      <p class="text-sm mb-3" style="color: var(--login-text-secondary)">
        <span v-if="qrStatus === 'loading'">正在生成二维码...</span>
        <span v-else-if="qrStatus === 'ready'"
          >使用
          <span class="font-bold" style="color: var(--login-text)">Nexus App</span>
          扫码登录</span
        >
        <span v-else-if="qrStatus === 'scanned'">等待手机确认...</span>
      </p>

      <!-- Status details / Controls -->
      <div class="h-[32px] flex items-center justify-center">
        <Transition name="fade" mode="out-in">
          <div v-if="qrStatus === 'ready'" class="w-full flex items-center gap-3">
            <div class="flex-1 flex items-center gap-2">
              <div
                class="progress-track flex-1 h-[3px] rounded-full overflow-hidden"
                style="background: var(--login-input-bg)"
              >
                <div
                  class="progress-bar h-full rounded-full"
                  :style="{ width: `${qrProgress}%` }"
                ></div>
              </div>
              <span
                class="text-[11px] font-mono w-6 text-right"
                style="color: var(--login-text-muted)"
                >{{ qrCountdown }}s</span
              >
            </div>
            <button
              @click="simulateQrScan"
              class="text-[11px] cursor-pointer hover:underline shrink-0"
              style="color: var(--color-primary)"
            >
              模拟扫码
            </button>
          </div>

          <button
            v-else-if="qrStatus === 'expired'"
            @click="refreshQrCode"
            class="px-5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 hover:scale-105"
            style="
              background: var(--login-card);
              color: var(--login-text);
              border: 1.5px solid var(--login-border);
            "
          >
            <svg
              class="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 2v6h-6"></path>
              <path d="M3 12a9 9 0 1 0 2.13-5.83L21 8"></path>
            </svg>
            刷新二维码
          </button>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .qr-container {
    background: var(--login-card);
    box-shadow: 0 8px 32px color-mix(in srgb, var(--color-primary) 15%, transparent);
  }

  .progress-bar {
    background: var(--color-primary);
    transition: width 0.3s linear;
  }
  .qr-ready .progress-bar {
    background: linear-gradient(
      90deg,
      var(--color-primary),
      var(--color-accent),
      var(--color-primary)
    );
    background-size: 200% 100%;
    animation: progress-gradient 2s linear infinite;
  }
  @keyframes progress-gradient {
    0% {
      background-position: 0% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  .qr-ready {
    animation: qr-pulse-glow 3s ease-in-out infinite;
  }
  @keyframes qr-pulse-glow {
    0%,
    100% {
      box-shadow: 0 8px 32px color-mix(in srgb, var(--color-primary) 15%, transparent);
    }
    50% {
      box-shadow: 0 8px 40px color-mix(in srgb, var(--color-primary) 15%, transparent);
    }
  }

  .scan-overlay {
    position: absolute;
    inset: 0;
    border-radius: 1.5rem;
    overflow: hidden;
  }

  .scan-line {
    position: absolute;
    left: 8%;
    right: 8%;
    height: 2px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      var(--color-primary) 20%,
      var(--color-accent) 50%,
      var(--color-primary) 80%,
      transparent 100%
    );
    animation: scan-move 2.5s ease-in-out infinite;
    box-shadow:
      0 0 8px var(--color-primary),
      0 0 20px color-mix(in srgb, var(--color-primary) 15%, transparent);
    border-radius: 1px;
    top: 5%;
  }
  @keyframes scan-move {
    0% {
      top: 5%;
      opacity: 0;
    }
    5% {
      opacity: 1;
    }
    50% {
      top: calc(95% - 2px);
      opacity: 1;
    }
    95% {
      opacity: 1;
    }
    100% {
      top: 5%;
      opacity: 0;
    }
  }

  .corner {
    position: absolute;
    width: 20px;
    height: 20px;
    border-color: var(--color-primary);
    border-style: solid;
    border-width: 0;
    opacity: 0.8;
  }
  .corner-tl {
    top: 8px;
    left: 8px;
    border-top-width: 2.5px;
    border-left-width: 2.5px;
    border-top-left-radius: 6px;
  }
  .corner-tr {
    top: 8px;
    right: 8px;
    border-top-width: 2.5px;
    border-right-width: 2.5px;
    border-top-right-radius: 6px;
  }
  .corner-bl {
    bottom: 8px;
    left: 8px;
    border-bottom-width: 2.5px;
    border-left-width: 2.5px;
    border-bottom-left-radius: 6px;
  }
  .corner-br {
    bottom: 8px;
    right: 8px;
    border-bottom-width: 2.5px;
    border-right-width: 2.5px;
    border-bottom-right-radius: 6px;
  }

  .state-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 1.5rem;
  }
  .loading-overlay {
    background: var(--login-card);
  }
  .expired-overlay {
    background: color-mix(in srgb, var(--login-card) 85%, transparent);
    backdrop-filter: blur(2px);
  }
  .scanned-overlay {
    background: color-mix(in srgb, var(--login-card) 90%, transparent);
  }
</style>
