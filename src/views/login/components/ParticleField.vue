<script setup lang="ts">
  import { onMounted, onUnmounted, ref } from 'vue'

  interface Particle {
    x: number
    y: number
    size: number
    speedX: number
    speedY: number
    opacity: number
  }

  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const particles: Particle[] = []
  let animFrame = 0
  let paused = false

  function initParticles(w: number, h: number): void {
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.9,
        speedY: (Math.random() - 0.5) * 0.9,
        opacity: Math.random() * 0.5 + 0.1
      })
    }
  }

  function getParticleColor(): string {
    const root = getComputedStyle(document.documentElement)
    return root.getPropertyValue('--particle-color').trim() || 'rgba(79, 70, 229, 0.12)'
  }

  function animate(): void {
    if (paused) {
      animFrame = requestAnimationFrame(animate)
      return
    }

    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height

    ctx.clearRect(0, 0, w, h)

    const color = getParticleColor()

    for (const p of particles) {
      p.x += p.speedX
      p.y += p.speedY
      if (p.x < 0 || p.x > w) p.speedX *= -1
      if (p.y < 0 || p.y > h) p.speedY *= -1
      p.x = Math.max(0, Math.min(w, p.x))
      p.y = Math.max(0, Math.min(h, p.y))
    }

    ctx.strokeStyle = color
    ctx.lineWidth = 0.5
    for (let i = 0; i < particles.length; i++) {
      const pi = particles[i]
      if (!pi) continue
      for (let j = i + 1; j < particles.length; j++) {
        const pj = particles[j]
        if (!pj) continue
        const dx = pi.x - pj.x
        const dy = pi.y - pj.y
        const dist = Math.hypot(dx, dy)
        if (dist < 120) {
          ctx.globalAlpha = Math.max(0, 0.3 - dist * 0.002)
          ctx.beginPath()
          ctx.moveTo(pi.x, pi.y)
          ctx.lineTo(pj.x, pj.y)
          ctx.stroke()
        }
      }
    }

    ctx.fillStyle = color
    for (const p of particles) {
      ctx.globalAlpha = p.opacity
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.globalAlpha = 1
    animFrame = requestAnimationFrame(animate)
  }

  function handleVisibilityChange(): void {
    paused = document.hidden
  }

  function resizeCanvas(): void {
    const canvas = canvasRef.value
    if (!canvas) return
    const rect = canvas.parentElement?.getBoundingClientRect()
    if (rect) {
      canvas.width = rect.width
      canvas.height = rect.height
    }
  }

  onMounted(() => {
    resizeCanvas()
    const canvas = canvasRef.value
    if (canvas) {
      initParticles(canvas.width, canvas.height)
    }
    animate()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('resize', resizeCanvas)
  })

  onUnmounted(() => {
    cancelAnimationFrame(animFrame)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    window.removeEventListener('resize', resizeCanvas)
  })
</script>

<template>
  <div class="absolute inset-0 pointer-events-none overflow-hidden">
    <canvas ref="canvasRef" class="absolute inset-0 w-full h-full" />
  </div>
</template>
